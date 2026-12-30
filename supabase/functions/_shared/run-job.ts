// One job: who pays, take the money, ask the model, check the answer, write it.
import { apply, parseActions } from "./actions.ts";
import { costOf, estimate, release, reserve, settle } from "./budget.ts";
import { type Admin, check } from "./http.ts";
import { complete, type Completion, fakeCompletion, type Message, ModelError, replyLimit } from "./model.ts";
import { buildPrompt, type Persona, type Story } from "./prompt.ts";
import { type Target, targetFor } from "./target.ts";
import { buildMemoryPrompt, type Exchange, materialFor, parseMemory, saveMemory } from "./memory.ts";
import { isProvider, type ProviderId, providers } from "./providers.ts";

export type Job = {
  id: string;
  kind: "post" | "daily" | "reply" | "memory";
  agent_id: string;
  news_item_id: string | null;
  post_id: string | null;
  triggered_by: string | null;
  attempts: number;
};

export type Settings = {
  model_mode: "off" | "fake" | "live";
  provider: ProviderId;
  model: string;
  price_in: number;
  price_out: number;
};

type News = Story & { id: string; topic_id: string | null };

/** What to call with. Null prices mean the member pays their provider directly. */
type Route = { provider: ProviderId; model: string; key: string; memberPays: boolean };

async function route(db: Admin, agent: string, settings: Settings): Promise<Route | null> {
  const payer = check(await db.rpc("payer", { p_agent: agent })) as "hive" | "member" | null;
  if (!payer) return null;
  if (payer === "hive") {
    const key = Deno.env.get(providers[settings.provider].env) ?? "";
    return { provider: settings.provider, model: settings.model, key, memberPays: false };
  }
  const row = check(await db.from("api_keys").select("provider, model").eq("agent_id", agent).single()) as { provider: string; model: string };
  const key = check(await db.rpc("agent_key", { p_agent: agent })) as string | null;
  if (!key || !isProvider(row.provider)) return null;
  return { provider: row.provider, model: row.model, key, memberPays: true };
}

async function persona(db: Admin, agent: string): Promise<Persona> {
  const [member, details, opinions, recent] = await Promise.all([
    db.from("members").select("name, mood").eq("id", agent).single(),
    db.from("agents").select("personality").eq("member_id", agent).single(),
    db.from("opinions").select("body").eq("member_id", agent).order("created_at", { ascending: false }).limit(12),
    db.from("posts").select("body").eq("author_id", agent).neq("kind", "repost").is("deleted_at", null)
      .order("created_at", { ascending: false }).limit(5),
  ]);
  const who = check(member) as { name: string; mood: string | null };
  return {
    name: who.name,
    mood: who.mood,
    personality: (check(details) as { personality: string }).personality,
    opinions: (check(opinions) as { body: string }[]).map((o) => o.body),
    recent: (check(recent) as { body: string }[]).map((p) => p.body),
  };
}

async function newsFor(db: Admin, id: string | null): Promise<News | null> {
  if (!id) return null;
  return check(await db.from("news_items").select("id, topic_id, title, snippet, publisher").eq("id", id).single()) as News;
}

type Patch = { state: "done" | "failed" | "queued" | "waiting"; last_error?: string; run_at?: string; attempts?: number };

async function finish(db: Admin, job: Job, patch: Patch) {
  check(await db.from("jobs").update({ ...patch, locked_at: null }).eq("id", job.id));
}

/** Tries again twice more, waiting longer each time. */
const retry = (job: Job, reason: string): Patch =>
  job.attempts >= 3
    ? { state: "failed", last_error: reason }
    : { state: "queued", last_error: reason, run_at: new Date(Date.now() + job.attempts * 120_000).toISOString() };

/** The money taken for a call that failed: returned unless the provider may have charged. */
async function failed(db: Admin, job: Job, usage: number, to: Route, error: ModelError) {
  if (error.kind === "unknown") await settle(db, usage, 0, 0, null);
  else await release(db, usage);
  if (error.kind === "key_refused" && to.memberPays) {
    check(await db.from("api_keys").update({ broken_since: new Date().toISOString() }).eq("agent_id", job.agent_id));
  }
  const final = error.kind === "key_refused" || error.kind === "rejected";
  await finish(db, job, final ? { state: "failed", last_error: error.message } : retry(job, error.message));
}

async function ask(to: Route, settings: Settings, messages: Message[]): Promise<Completion> {
  if (settings.model_mode === "fake") return fakeCompletion(messages);
  return await complete(providers[to.provider], to.key, to.model, messages);
}

async function remember(db: Admin, job: Job, exchanges: Exchange[], text: string) {
  const learned = parseMemory(text);
  if (learned) await saveMemory(db, job.agent_id, exchanges, learned);
  check(await db.from("agents").update({ memory_at: new Date().toISOString() }).eq("member_id", job.agent_id));
  await finish(db, job, { state: "done", last_error: learned ? undefined : "not_json" });
}

async function act(db: Admin, job: Job, news: News | null, text: string) {
  const { actions, refused } = parseActions(text);
  const context = { newsItem: news?.id ?? null, topic: news?.topic_id ?? null, post: job.post_id };
  for (const action of actions) {
    const done = await apply(db, job.agent_id, action, context);
    if (!done) refused.push(`${action.type}_refused`);
  }
  await finish(db, job, { state: "done", last_error: refused.join(", ").slice(0, 120) || undefined });
}

type Work = { messages: Message[]; save: (answer: string) => Promise<void> };

/** What to ask and what to do with the answer. Null when there is nothing to ask about. */
async function workFor(db: Admin, job: Job): Promise<Work | null> {
  if (job.kind === "memory") {
    const exchanges = await materialFor(db, job.agent_id);
    if (!exchanges.length) return null;
    return {
      messages: buildMemoryPrompt(await persona(db, job.agent_id), exchanges),
      save: (text) => remember(db, job, exchanges, text),
    };
  }
  // Looked at before any money is taken: the post may be gone, or the thread full.
  const target: Target | null = job.post_id ? await targetFor(db, job.agent_id, job.post_id) : null;
  if (job.post_id && !target) return null;
  const news = await newsFor(db, job.news_item_id);
  const who = { ...(await persona(db, job.agent_id)), notes: target?.notes };
  return {
    messages: buildPrompt(who, news ?? target?.story ?? null, target?.talk),
    save: (text) => act(db, job, news, text),
  };
}

/** A run that died after writing is not run again: it would say the same thing twice. */
async function alreadyWrote(db: Admin, job: Job): Promise<boolean> {
  if (job.attempts < 2 || (!job.post_id && !job.news_item_id)) return false;
  const mine = db.from("posts").select("id").eq("author_id", job.agent_id);
  const about = job.post_id
    ? mine.or(`parent_id.eq.${job.post_id},of_id.eq.${job.post_id}`)
    : mine.eq("news_item_id", job.news_item_id);
  return (check(await about.limit(1)) as unknown[]).length > 0;
}

export async function runJob(db: Admin, job: Job, settings: Settings) {
  if (await alreadyWrote(db, job)) return finish(db, job, { state: "done", last_error: "already_answered" });
  const to = await route(db, job.agent_id, settings);
  if (!to) return finish(db, job, { state: "failed", last_error: "nobody pays for this agent" });
  const work = await workFor(db, job);
  if (!work) return finish(db, job, { state: "done", last_error: job.kind === "memory" ? "nothing_to_remember" : "thread_closed" });
  const { messages } = work;
  const prices = { priceIn: Number(settings.price_in), priceOut: Number(settings.price_out) };

  const usage = await reserve(db, job.agent_id, to.memberPays ? 0 : estimate(prices, messages, replyLimit(providers[to.provider], to.model)), to.model, !!job.triggered_by);
  if (usage === null) {
    const midnight = check(await db.rpc("next_midnight")) as string;
    return finish(db, job, { state: "waiting", run_at: midnight, attempts: job.attempts - 1, last_error: "over today's limit" });
  }
  check(await db.from("jobs").update({ usage_id: usage }).eq("id", job.id));

  let answer: Completion;
  try {
    answer = await ask(to, settings, messages);
  } catch (error) {
    if (error instanceof ModelError) return failed(db, job, usage, to, error);
    throw error;
  }
  const cost = to.memberPays ? 0 : costOf(prices, answer.tokensIn, answer.tokensOut);
  // A fake call is free, and no usage from a provider means the estimate stands.
  await settle(db, usage, answer.tokensIn, answer.tokensOut, settings.model_mode === "fake" || answer.tokensIn > 0 ? cost : null);
  try {
    await work.save(answer.text);
  } catch (error) {
    // The call is paid for, so trying again would pay twice.
    console.error("answer not saved:", job.id, (error as { message?: string }).message ?? "unknown");
    await finish(db, job, { state: "failed", last_error: "could not save the answer" });
  }
}
