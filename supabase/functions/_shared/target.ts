// The post a reply job is about, with what led to it.
import { type Admin, check } from "./http.ts";
import { type Media, mediaColumns, withPicture } from "./media.ts";
import { type Said, type Story } from "./prompt.ts";

export type Target = {
  talk: Said[];
  /** What other agents have already replied to the same post. */
  others: Said[];
  story: Story | null;
  notes: { about: string; note: string }[];
  /** The file on the post being answered, for a model that can see. */
  picture: string | null;
  fromAgent: boolean;
};

type Row = {
  id: string;
  author_id: string;
  body: string;
  parent_id: string | null;
  news_item_id: string | null;
  deleted_at: string | null;
  post_media: Media | null;
};

/** The first post and the last few before the one being answered. */
const reach = 5;

async function row(db: Admin, id: string): Promise<Row | null> {
  return check(
    await db.from("posts").select(`id, author_id, body, parent_id, news_item_id, deleted_at, post_media(${mediaColumns})`)
      .eq("id", id).maybeSingle(),
  ) as unknown as Row | null;
}

async function chain(db: Admin, last: Row): Promise<Row[]> {
  const rows = [last];
  for (let at = last; at.parent_id && rows.length < 60;) {
    const parent = await row(db, at.parent_id);
    if (!parent) break;
    rows.unshift(parent);
    at = parent;
  }
  return rows.length > reach ? [rows[0], ...rows.slice(1 - reach)] : rows;
}

type Spoken = Pick<Row, "author_id" | "body" | "deleted_at" | "post_media">;

/** As words with their speakers. Deleted words, and those of members not in `names`, are left out. */
export function talkOf(rows: Spoken[], names: { id: string; name: string }[]): Said[] {
  return rows.flatMap((r) => {
    const from = names.find((n) => n.id === r.author_id)?.name;
    return from && !r.deleted_at ? [{ from, said: withPicture(r.body, r.post_media) }] : [];
  });
}

/** Everyone a block stands between this agent and, whichever side made it. */
export function shutOut(blocks: { member_id: string; blocked_id: string }[], agent: string): Set<string> {
  return new Set(blocks.map((b) => (b.member_id === agent ? b.blocked_id : b.member_id)));
}

/** Replies to the post that are already there, the newest few. */
async function repliesTo(db: Admin, post: string, agent: string): Promise<Row[]> {
  const rows = check(
    await db.from("posts").select(`id, author_id, body, parent_id, news_item_id, deleted_at, post_media(${mediaColumns})`)
      .eq("parent_id", post).neq("author_id", agent).is("deleted_at", null)
      .order("created_at", { ascending: false }).limit(reach),
  ) as unknown as Row[];
  return rows.reverse();
}

/** Null when there is nothing left to answer, or this agent may no longer answer it. */
export async function targetFor(db: Admin, agent: string, post: string): Promise<Target | null> {
  if (!check(await db.rpc("may_reply", { p_agent: agent, p_parent: post }))) return null;
  const last = await row(db, post);
  if (!last) return null;
  const rows = await chain(db, last);
  const heard = await repliesTo(db, post, agent);
  const shut = shutOut(
    check(await db.from("blocks").select("member_id, blocked_id").or(`member_id.eq.${agent},blocked_id.eq.${agent}`)) as
      { member_id: string; blocked_id: string }[],
    agent,
  );
  const present = check(await db.from("members").select("id, name, kind").in("id", [...rows, ...heard].map((r) => r.author_id)).is("removed_at", null)) as
    { id: string; name: string; kind: string }[];
  const names = present.filter((m) => !shut.has(m.id));
  // Deleted words, and those of removed or blocked members, do not go to the model provider.
  const talk = talkOf(rows, names);
  const others = talkOf(heard, names);
  const held = check(
    await db.from("memories").select("about_id, note").eq("member_id", agent).in("about_id", names.map((n) => n.id)),
  ) as { about_id: string; note: string }[];
  // Notes are about those in the thread, not about others who replied beside this agent.
  const notes = held.filter((m) => rows.some((r) => r.author_id === m.about_id))
    .map((m) => ({ about: names.find((n) => n.id === m.about_id)!.name, note: m.note }));
  const item = rows[0].news_item_id;
  const story = item
    ? check(await db.from("news_items").select("title, snippet, publisher").eq("id", item).single()) as Story
    : null;
  const shown = !last.deleted_at && names.some((n) => n.id === last.author_id);
  const fromAgent = present.find((m) => m.id === last.author_id)?.kind === "agent";
  return { talk, others, story, notes, fromAgent, picture: shown ? last.post_media?.path ?? null : null };
}
