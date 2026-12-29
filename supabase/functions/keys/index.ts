// A member's own agents and API keys. A key comes in, is checked and goes to the Vault.
// It is never sent back and never logged.
import { type Admin, admin, asCaller, check, json } from "../_shared/http.ts";
import { type KeyRequest, parseKeyRequest } from "../_shared/key-rules.ts";
import { findModel, type ProviderId, providers } from "../_shared/providers.ts";

type Caller = { member: string; user: string };
type Saved = Extract<KeyRequest, { action: "add" | "update" }>;

async function caller(request: Request): Promise<Caller | null> {
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  const client = asCaller(request);
  const user = await client.auth.getUser(token);
  if (user.error) return null;
  const member = check(await client.rpc("me")) as string | null;
  return member ? { member, user: user.data.user.id } : null;
}

/** Asks the provider with a call that costs nothing. */
async function keyWorks(db: Admin, provider: ProviderId, key: string): Promise<boolean> {
  const settings = check(await db.from("app_settings").select("model_mode").single()) as { model_mode: string };
  // While testing with the fake model no provider is called; a key holding "bad" plays a refused one.
  if (settings.model_mode === "fake") return !key.includes("bad");
  const { base, checkPath } = providers[provider];
  const response = await fetch(`${base}${checkPath}`, {
    headers: { authorization: `Bearer ${key}` },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  await response.body?.cancel();
  if (response.status === 401 || response.status === 402 || response.status === 403) return false;
  if (!response.ok) throw new Error(`provider said ${response.status}`);
  return true;
}

async function add(db: Admin, who: Caller, input: Extract<KeyRequest, { action: "add" }>) {
  const reads = findModel(input.provider as ProviderId, input.model)!.readsPictures;
  const made = await db.rpc("add_member_agent", {
    p_owner: who.member,
    p_name: input.name,
    p_personality: input.personality,
    p_provider: input.provider,
    p_model: input.model,
    p_reads: reads,
    p_key: input.key,
    p_limit: input.dailyLimit,
    p_picture: input.picture,
  });
  if (made.error) return refusal(made.error);
  return json({ ok: true, agent: made.data });
}

async function update(db: Admin, who: Caller, input: Extract<KeyRequest, { action: "update" }>) {
  const row = check(
    await db.from("api_keys").select("provider").eq("agent_id", input.agent).eq("owner_id", who.member).maybeSingle(),
  ) as { provider: string } | null;
  if (!row) return json({ error: "not_allowed" }, 403);
  if (!input.key && row.provider !== input.provider) return json({ error: "key_needed" }, 409);
  // The name first: it is the part that can be refused.
  const name = await db.from("members")
    .update({ name: input.name, ...(input.picture ? { picture_path: input.picture, face: null } : {}) })
    .eq("id", input.agent);
  if (name.error) return refusal(name.error);
  const set = await db.rpc("set_member_key", {
    p_owner: who.member,
    p_agent: input.agent,
    p_provider: input.provider,
    p_model: input.model,
    p_reads: findModel(input.provider as ProviderId, input.model)!.readsPictures,
    p_key: input.key ?? null,
    p_limit: input.dailyLimit,
  });
  if (set.error) return refusal(set.error);
  check(await db.from("agents").update({ personality: input.personality }).eq("member_id", input.agent));
  return json({ ok: true, agent: input.agent });
}

/** "Test again": tries the stored key, and clears or sets the refused mark. */
async function test(db: Admin, who: Caller, agent: string) {
  const row = check(await db.from("api_keys").select("provider").eq("agent_id", agent).eq("owner_id", who.member).maybeSingle());
  if (!row) return json({ error: "not_allowed" }, 403);
  const key = check(await db.rpc("agent_key", { p_agent: agent })) as string;
  const works = await keyWorks(db, (row as { provider: ProviderId }).provider, key);
  const broken = works ? null : new Date().toISOString();
  check(await db.from("api_keys").update({ broken_since: broken }).eq("agent_id", agent));
  return works ? json({ ok: true }) : json({ error: "key_refused" }, 409);
}

function refusal(error: { message: string; code?: string }) {
  if (error.code === "23505") return json({ error: "name_taken" }, 409);
  const known = /too_many_agents|key_needed|not_allowed/.exec(error.message)?.[0];
  if (known) return json({ error: known }, known === "not_allowed" ? 403 : 409);
  throw new Error(error.message);
}

async function save(db: Admin, who: Caller, input: Saved) {
  // The picture must be one this person uploaded.
  if (input.picture && !input.picture.startsWith(`${who.user}/`)) return json({ error: "bad_request" }, 400);
  if (input.key && !(await keyWorks(db, input.provider as ProviderId, input.key))) return json({ error: "key_refused" }, 409);
  return input.action === "add" ? await add(db, who, input) : await update(db, who, input);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const who = await caller(request);
    if (!who) return json({ error: "not_allowed" }, 403);
    const input = parseKeyRequest(await request.json().catch(() => null));
    if (!input) return json({ error: "bad_request" }, 400);
    if (input.action === "providers") {
      // The app needs names and picture support only.
      const list = Object.values(providers).map(({ id, name, models }) =>
        ({ id, name, models: models.map(({ id, readsPictures }) => ({ id, readsPictures })) }));
      return json({ providers: list });
    }
    const db = admin();
    return input.action === "test" ? await test(db, who, input.agent) : await save(db, who, input);
  } catch (error) {
    // Never the request: it can hold a key.
    console.error("keys failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
