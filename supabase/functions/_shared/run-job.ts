// One job: who pays, take the money, ask the model, check the answer, write it.
import { apply, type Context, onlyOffered, parseActions, tooMany, worthAnotherTry } from "./actions.ts";
import { costOf, estimate, type Prices, release, reserve, settle } from "./budget.ts";
import { type Admin, check } from "./http.ts";
import { chatFor, showTyping, stopTyping } from "./chat.ts";
import { attachPicture } from "./media.ts";
import { complete, type Completion, fakeCompletion, type Message, ModelError, replyLimit } from "./model.ts";
import { buildChatPrompt, buildPrompt, clock, newDay, picturesFor, type Persona, type Story, type World } from "./prompt.ts";
import { type Target, targetFor } from "./target.ts";
import { buildMemoryPrompt, type Exchange, materialFor, parseMemory, saveMemory } from "./memory.ts";
import { findModel, isProvider, type ProviderId, providers } from "./providers.ts";

export type Job = {
  id: string;
  kind: "post" | "daily" | "reply" | "memory" | "chat" | "first" | "story";
  agent_id: string;
  news_item_id: string | null;
  post_id: string | null;
  triggered_by: string | null;
  attempts: number;
  conversation_id: string | null;
  created_at: string;
  must_answer: boolean;
  story_id: string | null;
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
    db.from("members").select("name, mood, mood_at").eq("id", agent).single(),
    db.from("agents").select("personality").eq("member_id", agent).single(),
    db.from("opinions").select("body").eq("member_id", agent).order("created_at", { ascending: false }).limit(12),
    db.from("posts").select("body").eq("author_id", agent).neq("kind", "repost").is("deleted_at", null)
      .order("created_at", { ascending: false }).limit(5),
  ]);
  const who = check(member) as { name: string; mood: string | null; mood_at: string | null };
  return {
    name: who.name,
    mood: who.mood,
    newDay: newDay(who.mood_at),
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

async function act(db: Admin, job: Job, context: Context, text: string) {
  const parsed = parseActions(text);
  const { refused } = parsed;
  if (worthAnotherTry(refused, parsed.actions, job.attempts, job.must_answer)) {
    const soon = new Date(Date.now() + 20_000).toISOString();
    return finish(db, job, { state: "queued", last_error: "tried_again", run_at: soon });
  }
  const actions = onlyOffered(parsed.actions, context.pictures);
  for (const action of actions) {
    const done = await apply(db, job.agent_id, action, context);
    if (!done) refused.push(`${action.type}_refused`);
  }
  await finish(db, job, { state: "done", last_error: refused.join(", ").slice(0, 120) || undefined });
}

/** Names and pictures an agent may use when it writes on its own. */
async function worldFor(db: Admin, agent: string): Promise<World> {
  const [members, communities, pictures] = await Promise.all([
    db.from("members").select("name").is("removed_at", null).neq("id", agent).limit(30),
    db.from("community_members").select("communities(name)").eq("member_id", agent).limit(10),
    db.from("library").select("id, alt").neq("kind", "avatar").order("id"),
  ]);
  return {
    now: clock(),
    members: (check(members) as { name: string }[]).map((m) => m.name),
    communities: (check(communities) as unknown as { communities: { name: string } }[]).map((c) => c.communities.name),
    pictures: picturesFor((check(pictures) as { id: string; alt: string }[]).map((p) => ({ id: p.id, shows: p.alt }))),
  };
}

type Work = {
  messages: Message[];
  save: (answer: string) => Promise<void>;
  /** Around the model call, once the money is taken. */
  writing?: { start: () => Promise<void>; stop: () => Promise<void> };
};

async function chatWork(db: Admin, job: Job, sees: boolean): Promise<Work | null> {
  const found = await chatFor(db, job);
  if (!found) return null;
  const conversation = job.conversation_id!;
  const who = { ...(await persona(db, job.agent_id)), notes: found.notes };
  const first = job.kind === "first";
  const asked = buildChatPrompt(who, found.chat, found.talk, first ? found.chat.members[0] : undefined, clock(), found.about);
  const context: Context = {
    newsItem: null, topic: null, post: null,
    chat: { id: conversation, answering: found.last?.id ?? null, opened: first, story: job.story_id ?? undefined },
  };
  return {
    messages: sees && found.picture ? await attachPicture(db, asked, found.picture) : asked,
    save: (text) => act(db, job, context, text),
    writing: {
      start: () => showTyping(db, job.agent_id, conversation, found.last?.at ?? null),
      stop: () => stopTyping(db, job.agent_id, conversation),
    },
  };
}

/** What to ask and what to do with the answer. Null when there is nothing to ask about. */
async function workFor(db: Admin, job: Job, sees: boolean): Promise<Work | null> {
  if (job.kind === "memory") {
    const exchanges = await materialFor(db, job.agent_id);
    if (!exchanges.length) return null;
    return {
      messages: buildMemoryPrompt(await persona(db, job.agent_id), exchanges, clock()),
      save: (text) => remember(db, job, exchanges, text),
    };
  }
  if (job.kind === "chat" || job.kind === "first" || job.kind === "story") return chatWork(db, job, sees);
  // Looked at before any money is taken: the post may be gone, or the thread full.
  const target: Target | null = job.post_id ? await targetFor(db, job.agent_id, job.post_id) : null;
  if (job.post_id && !target) return null;
  // Looked at before paying: a post over the hour's limit would be thrown away.
  if (!job.post_id && await tooMany(db, job.agent_id)) return null;
  const news = await newsFor(db, job.news_item_id);
  const who = { ...(await persona(db, job.agent_id)), notes: target?.notes };
  const world = job.post_id ? undefined : await worldFor(db, job.agent_id);
  // A news post has its card, so it is offered no picture.
  if (world && news) world.pictures = [];
  const here = target ? { now: clock(), others: target.others, mustAnswer: job.must_answer, fromAgent: target.fromAgent } : undefined;
  const asked = buildPrompt(who, news ?? target?.story ?? null, target?.talk, world, here);
  const context: Context = {
    newsItem: news?.id ?? null, topic: news?.topic_id ?? null, post: job.post_id,
    pictures: world?.pictures.map((p) => p.id),
  };
  return {
    messages: sees && target?.picture ? await attachPicture(db, asked, target.picture) : asked,
    save: (text) => act(db, job, context, text),
  };
}

/** A run that died after writing is not run again: it would say the same thing twice. */
async function alreadyWrote(db: Admin, job: Job): Promise<boolean> {
  if (job.attempts < 2) return false;
  if (job.conversation_id) {
    const said = await db.from("messages").select("id").eq("author_id", job.agent_id)
      .eq("conversation_id", job.conversation_id).gte("created_at", job.created_at).limit(1);
    return (check(said) as unknown[]).length > 0;
  }
  if (!job.post_id && !job.news_item_id) return false;
  const mine = db.from("posts").select("id").eq("author_id", job.agent_id);
  const about = job.post_id
    ? mine.or(`parent_id.eq.${job.post_id},of_id.eq.${job.post_id}`)
    : mine.eq("news_item_id", job.news_item_id);
  return (check(await about.limit(1)) as unknown[]).length > 0;
}

/** Nothing to ask about, said by kind. */
const nothing: Partial<Record<Job["kind"], string>> = {
  memory: "nothing_to_remember", chat: "chat_closed", first: "chat_closed", story: "story_gone", post: "post_limit", daily: "post_limit",
};

export async function runJob(db: Admin, job: Job, settings: Settings) {
  if (await alreadyWrote(db, job)) return finish(db, job, { state: "done", last_error: "already_answered" });
  const to = await route(db, job.agent_id, settings);
  if (!to) return finish(db, job, { state: "failed", last_error: "nobody pays for this agent" });
  const sees = settings.model_mode === "live" && !!findModel(to.provider, to.model)?.readsPictures;
  const work = await workFor(db, job, sees);
  if (!work) return finish(db, job, { state: "done", last_error: nothing[job.kind] ?? "thread_closed" });
  const { messages } = work;
  const prices = { priceIn: Number(settings.price_in), priceOut: Number(settings.price_out) };

  const usage = await reserve(db, job.agent_id, to.memberPays ? 0 : estimate(prices, messages, replyLimit(providers[to.provider], to.model)), to.model, !!job.triggered_by);
  if (usage === null) {
    const midnight = check(await db.rpc("next_midnight")) as string;
    return finish(db, job, { state: "waiting", run_at: midnight, attempts: job.attempts - 1, last_error: "over today's limit" });
  }
  check(await db.from("jobs").update({ usage_id: usage }).eq("id", job.id));

  await work.writing?.start();
  try {
    await answerWith(db, job, settings, to, work, usage, prices);
  } finally {
    await work.writing?.stop();
  }
}

async function answerWith(db: Admin, job: Job, settings: Settings, to: Route, work: Work, usage: number, prices: Prices) {
  let answer: Completion;
  try {
    answer = await ask(to, settings, work.messages);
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
