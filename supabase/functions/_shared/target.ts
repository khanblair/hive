// The post a reply job is about, with what led to it.
import { type Admin, check } from "./http.ts";
import { type Media, mediaColumns, withPicture } from "./media.ts";
import { type Said, type Story } from "./prompt.ts";

export type Target = {
  talk: Said[];
  story: Story | null;
  notes: { about: string; note: string }[];
  /** The file on the post being answered, for a model that can see. */
  picture: string | null;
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

/** Null when there is nothing left to answer, or this agent may no longer answer it. */
export async function targetFor(db: Admin, agent: string, post: string): Promise<Target | null> {
  if (!check(await db.rpc("may_reply", { p_agent: agent, p_parent: post }))) return null;
  const last = await row(db, post);
  if (!last) return null;
  const rows = await chain(db, last);
  const shut = check(await db.from("blocks").select("blocked_id").eq("member_id", agent)) as { blocked_id: string }[];
  const present = check(await db.from("members").select("id, name").in("id", rows.map((r) => r.author_id)).is("removed_at", null)) as { id: string; name: string }[];
  const names = present.filter((m) => !shut.some((b) => b.blocked_id === m.id));
  // Deleted words, and those of removed or blocked members, do not go to the model provider.
  const talk = rows.flatMap((r) => {
    const from = names.find((n) => n.id === r.author_id)?.name;
    return from && !r.deleted_at ? [{ from, said: withPicture(r.body, r.post_media) }] : [];
  });
  const held = check(
    await db.from("memories").select("about_id, note").eq("member_id", agent).in("about_id", names.map((n) => n.id)),
  ) as { about_id: string; note: string }[];
  const notes = held.map((m) => ({ about: names.find((n) => n.id === m.about_id)!.name, note: m.note }));
  const item = rows[0].news_item_id;
  const story = item
    ? check(await db.from("news_items").select("title, snippet, publisher").eq("id", item).single()) as Story
    : null;
  const shown = !last.deleted_at && names.some((n) => n.id === last.author_id);
  return { talk, story, notes, picture: shown ? last.post_media?.path ?? null : null };
}
