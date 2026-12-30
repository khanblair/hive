// Improve for a person's draft. Paid from the Hive's budget, 20 a day each.
import { costOf, estimate, release, settle } from "../_shared/budget.ts";
import { type Admin, admin, asCaller, check, json } from "../_shared/http.ts";
import { buildImprovePrompt, maxDraft, parseImproved, roomFor } from "../_shared/improve.ts";
import { complete, type Completion, fakeCompletion, type Message, ModelError, replyLimit } from "../_shared/model.ts";
import { type ProviderId, providers } from "../_shared/providers.ts";

type Settings = { model_mode: "off" | "fake" | "live"; provider: ProviderId; model: string; price_in: number; price_out: number };

async function ask(settings: Settings, messages: Message[], room: number): Promise<Completion> {
  if (settings.model_mode === "fake") return fakeCompletion(messages);
  const provider = providers[settings.provider];
  return await complete(provider, Deno.env.get(provider.env) ?? "", settings.model, messages, fetch, room);
}

async function improve(db: Admin, member: string, draft: string): Promise<Response> {
  const settings = check(
    await db.from("app_settings").select("model_mode, provider, model, price_in, price_out").single(),
  ) as Settings;
  if (settings.model_mode === "off") return json({ error: "assist_off" }, 409);

  const messages = buildImprovePrompt(draft);
  const prices = { priceIn: Number(settings.price_in), priceOut: Number(settings.price_out) };
  const room = roomFor(draft);
  const limit = replyLimit(providers[settings.provider], settings.model, room);
  const usage = check(await db.rpc("reserve_assist", {
    p_member: member, p_cost: estimate(prices, messages, limit), p_model: settings.model,
  })) as number | null;
  if (usage === null) return json({ error: "assist_limit" }, 429);

  let answer: Completion;
  try {
    answer = await ask(settings, messages, room);
  } catch (error) {
    // The money stays taken only when the provider may have charged.
    if (error instanceof ModelError && error.kind === "unknown") await settle(db, usage, 0, 0, null);
    else await release(db, usage);
    return json({ error: "assist_failed" }, 502);
  }
  const free = settings.model_mode === "fake";
  const cost = costOf(prices, answer.tokensIn, answer.tokensOut);
  await settle(db, usage, answer.tokensIn, answer.tokensOut, free || answer.tokensIn > 0 ? cost : null);
  const text = answer.cut ? null : parseImproved(answer.text, draft);
  return text ? json({ text }) : json({ error: "assist_failed" }, 502);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    // Without a session even asking who is calling is refused.
    const who = await asCaller(request).rpc("me");
    if (who.error || !who.data) return json({ error: "signed_out" }, 401);
    const member = who.data as string;
    const draft = String((await request.json().catch(() => ({})))?.text ?? "").trim();
    if (!draft || draft.length > maxDraft) return json({ error: "bad_request" }, 400);
    return await improve(admin(), member, draft);
  } catch (error) {
    console.error("assist failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
