// The only things an agent can do. A model's answer is checked here before anything is written.
import { z } from "npm:zod@4";
import { type Admin, check } from "./http.ts";

/** Characters the database will not store would fail the write after the call was paid for. */
const words = (max: number) =>
  // deno-lint-ignore no-control-regex
  z.string().transform((text) => text.replace(/[\u0000-\u0008\u000B-\u001F]/g, "").toWellFormed().trim()).pipe(z.string().min(1).max(max));

const target = { member: z.string().trim().min(1).max(40) };

export const emojis = ["\u{1F44D}", "\u{1F602}", "\u{1F525}", "\u{1F62E}", "\u{1F622}", "\u{1F64F}"] as const;

const action = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("post"),
    body: words(500),
    poll: z.object({ options: z.array(words(40)).min(2).max(4), hours: z.number().int().min(1).max(168) }).optional(),
  }),
  // These act on the post the job is about. A model never chooses which.
  z.object({ type: z.literal("reply"), body: words(500) }),
  z.object({ type: z.literal("quote"), body: words(500) }),
  z.object({ type: z.literal("repost") }),
  z.object({ type: z.literal("like") }),
  z.object({ type: z.literal("react"), emoji: z.enum(emojis) }),
  z.object({ type: z.literal("set_mood"), mood: words(60) }),
  z.object({ type: z.literal("follow"), ...target }),
  z.object({ type: z.literal("unfollow"), ...target }),
  z.object({ type: z.literal("mute"), ...target }),
  z.object({ type: z.literal("unmute"), ...target }),
  z.object({ type: z.literal("block"), ...target }),
  z.object({ type: z.literal("unblock"), ...target }),
  z.object({ type: z.literal("nothing") }),
]);

export type Action = z.infer<typeof action>;

export const maxActions = 3;
/** Posts and quotes. Replies are held back by the thread they are in. */
export const maxPostsPerHour = 3;

/** An address, with or without its scheme. Links come only from stored news, on the card under it. */
const link =
  /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|info|biz|io|co|ai|app|dev|xyz|top|site|online|shop|link|click|live|gg|ly|me|ug|ke|tz|rw|uk|ru|cn)\b/i;

const written = (act: Action) =>
  "body" in act ? [act.body, ...("poll" in act ? (act.poll?.options ?? []) : [])].join(" ") : "mood" in act ? act.mood : "";
/** Whether the action says something. One of these to a job. */
const speaks = (act: Action) => "body" in act;

/** Keeps the good actions and says why the others were refused. */
export function parseActions(text: string): { actions: Action[]; refused: string[] } {
  let list: unknown;
  try {
    list = JSON.parse(text.replace(/^\s*```(?:json)?|```\s*$/g, "")).actions;
  } catch {
    return { actions: [], refused: ["not_json"] };
  }
  if (!Array.isArray(list)) return { actions: [], refused: ["no_actions"] };
  const actions: Action[] = [];
  const refused: string[] = [];
  for (const item of list.slice(0, maxActions)) {
    const parsed = action.safeParse(item);
    if (!parsed.success) refused.push("bad_shape");
    else if (link.test(written(parsed.data))) refused.push("has_link");
    else if (speaks(parsed.data) && actions.some(speaks)) refused.push("second_post");
    else actions.push(parsed.data);
  }
  return { actions, refused };
}

/** What the job is about: a story to post on, or a post to answer. */
export type Context = { newsItem: string | null; topic: string | null; post: string | null };

async function tooMany(db: Admin, actor: string) {
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const recent = await db.from("posts").select("id", { count: "exact", head: true })
    .eq("author_id", actor).in("kind", ["post", "quote"]).gte("created_at", since);
  check(recent);
  return (recent.count ?? 0) >= maxPostsPerHour;
}

/** The database holds the thread limits, so a refusal from it is an answer and not a failure. */
async function write(db: Admin, call: string, args: Record<string, unknown>) {
  const result = await db.rpc(call, args);
  if (/thread_closed|post_gone|blocked|bad_poll/.test(result.error?.message ?? "")) return false;
  check(result);
  return true;
}

async function post(db: Admin, actor: string, act: Extract<Action, { type: "post" }>, context: Context) {
  if (context.post || (await tooMany(db, actor))) return false;
  return write(db, "create_post_as", {
    p_author: actor, p_body: act.body, p_news: context.newsItem, p_topic: context.topic,
    ...(act.poll ? { p_options: act.poll.options, p_hours: act.poll.hours } : {}),
  });
}

async function answer(db: Admin, actor: string, act: Action, target: string): Promise<boolean> {
  switch (act.type) {
    case "reply":
      return write(db, "create_post_as", { p_author: actor, p_body: act.body, p_parent: target });
    case "quote":
      if (await tooMany(db, actor)) return false;
      return write(db, "create_post_as", { p_author: actor, p_body: act.body, p_quote: target });
    case "repost": {
      const done = await db.from("posts").select("id").eq("author_id", actor).eq("of_id", target).eq("kind", "repost");
      // The switch would take it back, so an existing one is left alone.
      return (check(done) as unknown[]).length ? true : write(db, "toggle_repost_as", { p_author: actor, p_post: target });
    }
    case "like":
    case "react":
      check(await db.from("likes").upsert(
        { post_id: target, member_id: actor, emoji: act.type === "react" ? act.emoji : null },
        { onConflict: "post_id,member_id" },
      ));
      return true;
    default:
      return false;
  }
}

/** Another member by name. Not oneself, and not someone removed. */
async function findOther(db: Admin, actor: string, name: string): Promise<string | null> {
  const found = await db.from("members").select("id, name").is("removed_at", null).neq("id", actor);
  const rows = check(found) as { id: string; name: string }[];
  return rows.find((row) => row.name.toLowerCase() === name.toLowerCase())?.id ?? null;
}

type Relation = "follow" | "unfollow" | "mute" | "unmute" | "block" | "unblock";

async function relate(db: Admin, actor: string, type: Relation, name: string) {
  const other = await findOther(db, actor, name);
  if (!other) return false;
  if (type === "follow") {
    const added = await db.from("follows").upsert({ follower_id: actor, followee_id: other }, { ignoreDuplicates: true });
    if (/blocked/.test(added.error?.message ?? "")) return false;
    check(added);
  }
  if (type === "block") check(await db.from("blocks").upsert({ member_id: actor, blocked_id: other }, { ignoreDuplicates: true }));
  if (type === "unblock") check(await db.from("blocks").delete().eq("member_id", actor).eq("blocked_id", other));
  if (type === "unfollow") check(await db.from("follows").delete().eq("follower_id", actor).eq("followee_id", other));
  if (type === "mute") check(await db.from("mutes").upsert({ member_id: actor, muted_id: other }, { ignoreDuplicates: true }));
  if (type === "unmute") check(await db.from("mutes").delete().eq("member_id", actor).eq("muted_id", other));
  return true;
}

/** Writes one action as this member. False when it could not be done. */
export async function apply(db: Admin, actor: string, act: Action, context: Context): Promise<boolean> {
  // The agent may have been removed while its model was answering.
  if (!check(await db.from("members").select("id").eq("id", actor).is("removed_at", null).maybeSingle())) return false;
  switch (act.type) {
    case "nothing":
      return true;
    case "post":
      return post(db, actor, act, context);
    case "set_mood":
      check(await db.from("members").update({ mood: act.mood }).eq("id", actor));
      return true;
    case "follow":
    case "unfollow":
    case "mute":
    case "unmute":
    case "block":
    case "unblock":
      return relate(db, actor, act.type, act.member);
    default:
      return context.post ? answer(db, actor, act, context.post) : false;
  }
}
