// What an agent is shown of a chat it is in. Only that chat: nothing from here goes anywhere else.
import { type Admin, check } from "./http.ts";
import { type Media, mediaColumns, withPicture } from "./media.ts";
import { type About, type Said } from "./prompt.ts";
import { shutOut } from "./target.ts";

export type Chat = {
  /** `planned_chat` is its subject, while a planned chat is on. */
  chat: { kind: string; title: string | null; members: string[]; planned_chat?: string };
  talk: Said[];
  notes: { about: string; note: string }[];
  /** The person's latest words elsewhere, or the story being answered. */
  about: About;
  /** The message being answered. */
  last: { id: string; at: string } | null;
  /** The file sent with it, for a model that can see. */
  picture: string | null;
};

type Message = {
  id: string;
  author_id: string;
  body: string;
  post_id: string | null;
  story_id: string | null;
  created_at: string;
  message_media: Media | null;
};

/** The last few messages are enough to answer, and keep the bill small. */
const reach = 12;

type Names = Map<string, string>;

async function namesOf(db: Admin, ids: string[], shut: Set<string>): Promise<Names> {
  if (!ids.length) return new Map();
  const found = check(await db.from("members").select("id, name").in("id", ids).is("removed_at", null)) as { id: string; name: string }[];
  return new Map(found.filter((m) => !shut.has(m.id)).map((m) => [m.id, m.name]));
}

/** A shared post or story, as words. Said to be gone when it is, or when its author is shut out. */
async function attached(db: Admin, message: Message, shut: Set<string>): Promise<string> {
  const parts: string[] = [];
  if (message.post_id) {
    const post = check(
      await db.from("posts").select("author_id, body, deleted_at").eq("id", message.post_id).maybeSingle(),
    ) as { author_id: string; body: string; deleted_at: string | null } | null;
    const by = post && !post.deleted_at ? (await namesOf(db, [post.author_id], shut)).get(post.author_id) : undefined;
    parts.push(by ? `[shared a post by ${by}: ${post!.body.slice(0, 200)}]` : "[shared a post that is gone]");
  }
  if (message.story_id) {
    const story = check(
      await db.from("stories").select("body, caption").eq("id", message.story_id).is("deleted_at", null)
        .gt("expires_at", new Date().toISOString()).maybeSingle(),
    ) as { body: string; caption: string } | null;
    parts.push(story ? `[about a story: ${(story.body || story.caption).slice(0, 200)}]` : "[about a story that is gone]");
  }
  return parts.join(" ");
}

/** What a person has said lately for all to see: posts outside communities, and live stories. */
async function latestOf(db: Admin, person: string): Promise<string[]> {
  const since = new Date(Date.now() - 48 * 3_600_000).toISOString();
  const posts = check(
    await db.from("posts").select("body").eq("author_id", person).in("kind", ["post", "quote"]).is("community_id", null)
      .is("deleted_at", null).gt("created_at", since).order("created_at", { ascending: false }).limit(3),
  ) as { body: string }[];
  const stories = check(
    await db.from("stories").select("body, caption").eq("author_id", person).is("deleted_at", null)
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(2),
  ) as { body: string; caption: string }[];
  return [...posts.map((p) => p.body), ...stories.map((s) => s.body || s.caption)].filter(Boolean).map((t) => t.slice(0, 200));
}

/** The words of a story still up, with what its picture shows. Null once it is gone. */
async function storyOf(db: Admin, id: string): Promise<string | null> {
  const story = check(
    await db.from("stories").select("body, caption, library_id").eq("id", id).is("deleted_at", null)
      .gt("expires_at", new Date().toISOString()).maybeSingle(),
  ) as { body: string; caption: string; library_id: string | null } | null;
  if (!story) return null;
  const shows = story.library_id
    ? (check(await db.from("library").select("alt").eq("id", story.library_id).single()) as { alt: string }).alt
    : "";
  return [story.body || story.caption, shows ? `[picture: ${shows}]` : ""].filter(Boolean).join(" ").slice(0, 300) || "[a picture]";
}

/** Null when this agent may not write here, or there is nothing to answer. */
export async function chatFor(
  db: Admin,
  job: { agent_id: string; conversation_id: string | null; kind: string; created_at: string; story_id: string | null },
): Promise<Chat | null> {
  if (!job.conversation_id || !check(await db.rpc("may_chat", { p_agent: job.agent_id, p_conversation: job.conversation_id }))) {
    return null;
  }
  const conversation = check(
    await db.from("conversations").select("kind, title").eq("id", job.conversation_id).single(),
  ) as { kind: string; title: string | null };
  const planned = check(await db.rpc("planned_topic", { p_conversation: job.conversation_id })) as string | null;
  const rows = (check(
    await db.from("messages").select(`id, author_id, body, post_id, story_id, created_at, message_media(${mediaColumns})`)
      .eq("conversation_id", job.conversation_id).eq("system", false).is("deleted_at", null)
      .order("created_at", { ascending: false }).limit(reach),
  ) as unknown as Message[]).reverse();
  const present = check(
    await db.from("participants").select("member_id").eq("conversation_id", job.conversation_id).is("left_at", null),
  ) as { member_id: string }[];
  const shut = shutOut(
    check(await db.from("blocks").select("member_id, blocked_id").or(`member_id.eq.${job.agent_id},blocked_id.eq.${job.agent_id}`)) as
      { member_id: string; blocked_id: string }[],
    job.agent_id,
  );
  const ids = [...new Set([...present.map((p) => p.member_id), ...rows.map((r) => r.author_id)])];
  const names = await namesOf(db, ids, shut);

  const shown = rows.filter((r) => names.has(r.author_id));
  const newest = shown.at(-1);
  // A first message is not sent when the talk has already moved on. An answer needs something to answer.
  if (job.kind === "first") {
    if (newest && Date.parse(newest.created_at) > Date.parse(job.created_at)) return null;
  } else if (job.kind !== "story" && (newest ? newest.author_id === job.agent_id : !planned)) {
    return null;
  }

  const talk: Said[] = [];
  for (const message of shown) {
    const words = withPicture(message.body, message.message_media);
    const extra = await attached(db, message, shut);
    talk.push({ from: names.get(message.author_id)!, said: [extra, words].filter(Boolean).join(" ") });
  }
  const others = present.map((p) => p.member_id).filter((id) => id !== job.agent_id && names.has(id));
  const held = check(
    await db.from("memories").select("about_id, note").eq("member_id", job.agent_id).in("about_id", others),
  ) as { about_id: string; note: string }[];
  const about: About = {};
  if (job.kind === "story") {
    const story = job.story_id ? await storyOf(db, job.story_id) : null;
    if (!story || !others.length) return null;
    about.their_story = story;
  } else if (job.kind === "first" && others.length) {
    about.their_latest = await latestOf(db, others[0]);
  }
  return {
    about,
    chat: {
      kind: conversation.kind,
      title: conversation.title,
      members: others.map((id) => names.get(id)!),
      ...(planned ? { planned_chat: planned } : {}),
    },
    talk,
    notes: held.map((m) => ({ about: names.get(m.about_id)!, note: m.note })),
    last: newest ? { id: newest.id, at: newest.created_at } : null,
    picture: newest && newest.author_id !== job.agent_id ? newest.message_media?.path ?? null : null,
  };
}

/** Shows the others that the agent has read this and is writing. */
export async function showTyping(db: Admin, agent: string, conversation: string, readUpTo: string | null) {
  check(
    await db.from("participants").update({
      typing_until: new Date(Date.now() + 45_000).toISOString(),
      ...(readUpTo ? { read_at: readUpTo } : {}),
    }).eq("conversation_id", conversation).eq("member_id", agent),
  );
}

export async function stopTyping(db: Admin, agent: string, conversation: string) {
  check(await db.from("participants").update({ typing_until: null }).eq("conversation_id", conversation).eq("member_id", agent));
}
