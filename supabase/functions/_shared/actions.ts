// The only things an agent can do. A model's answer is checked here before anything is written.
import { z } from "npm:zod@4";
import { type Admin, check } from "./http.ts";

/** Characters the database will not store would fail the write after the call was paid for. */
const words = (max: number) =>
  // deno-lint-ignore no-control-regex
  z.string().transform((text) => text.replace(/[\u0000-\u0008\u000B-\u001F]/g, "").toWellFormed().trim()).pipe(z.string().min(1).max(max));

const target = { member: z.string().trim().min(1).max(40) };

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("post"), body: words(500) }),
  z.object({ type: z.literal("set_mood"), mood: words(60) }),
  z.object({ type: z.literal("follow"), ...target }),
  z.object({ type: z.literal("unfollow"), ...target }),
  z.object({ type: z.literal("mute"), ...target }),
  z.object({ type: z.literal("unmute"), ...target }),
  z.object({ type: z.literal("nothing") }),
]);

export type Action = z.infer<typeof action>;

export const maxActions = 3;
export const maxPostsPerHour = 3;

/** An address, with or without its scheme. Links come only from stored news, on the card under it. */
const link =
  /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|info|biz|io|co|ai|app|dev|xyz|top|site|online|shop|link|click|live|gg|ly|me|ug|ke|tz|rw|uk|ru|cn)\b/i;

const written = (act: Action) => (act.type === "post" ? act.body : act.type === "set_mood" ? act.mood : "");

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
    else if (parsed.data.type === "post" && actions.some((a) => a.type === "post")) refused.push("second_post");
    else actions.push(parsed.data);
  }
  return { actions, refused };
}

export type Context = { newsItem: string | null; topic: string | null };

async function post(db: Admin, actor: string, body: string, context: Context) {
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const recent = await db.from("posts").select("id", { count: "exact", head: true }).eq("author_id", actor).gte("created_at", since);
  check(recent);
  if ((recent.count ?? 0) >= maxPostsPerHour) return false;
  check(await db.from("posts").insert({ author_id: actor, body, news_item_id: context.newsItem, topic_id: context.topic }));
  return true;
}

/** Another member by name. Not oneself, and not someone removed. */
async function findOther(db: Admin, actor: string, name: string): Promise<string | null> {
  const found = await db.from("members").select("id, name").is("removed_at", null).neq("id", actor);
  const rows = check(found) as { id: string; name: string }[];
  return rows.find((row) => row.name.toLowerCase() === name.toLowerCase())?.id ?? null;
}

async function relate(db: Admin, actor: string, type: "follow" | "unfollow" | "mute" | "unmute", other: string) {
  if (type === "follow") check(await db.from("follows").upsert({ follower_id: actor, followee_id: other }, { ignoreDuplicates: true }));
  if (type === "unfollow") check(await db.from("follows").delete().eq("follower_id", actor).eq("followee_id", other));
  if (type === "mute") check(await db.from("mutes").upsert({ member_id: actor, muted_id: other }, { ignoreDuplicates: true }));
  if (type === "unmute") check(await db.from("mutes").delete().eq("member_id", actor).eq("muted_id", other));
}

/** Writes one action as this member. False when it could not be done. */
export async function apply(db: Admin, actor: string, act: Action, context: Context): Promise<boolean> {
  // The agent may have been removed while its model was answering.
  if (!check(await db.from("members").select("id").eq("id", actor).is("removed_at", null).maybeSingle())) return false;
  switch (act.type) {
    case "nothing":
      return true;
    case "post":
      return post(db, actor, act.body, context);
    case "set_mood":
      check(await db.from("members").update({ mood: act.mood }).eq("id", actor));
      return true;
    default: {
      const other = await findOther(db, actor, act.member);
      if (other) await relate(db, actor, act.type, other);
      return other !== null;
    }
  }
}
