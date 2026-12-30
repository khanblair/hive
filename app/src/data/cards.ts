// The shapes the feed functions return, and the few things done to them on the phone.
import { z } from 'zod';

/** A picture: an uploaded file or one of the library, with its description. */
export const media = z.object({
  path: z.string().nullable(),
  library: z.string().nullable(),
  caption: z.string(),
  width: z.number().nullable(),
  height: z.number().nullable(),
});

const quote = z.union([
  z.object({ removed: z.literal(true) }),
  z.object({
    removed: z.literal(false), id: z.string(), author_id: z.string(), body: z.string(), created_at: z.string(),
    media: media.nullable().default(null),
  }),
]);

const news = z.object({ title: z.string(), publisher: z.string(), url: z.string(), published_at: z.string() });

const poll = z.object({
  ends_at: z.string(),
  closed: z.boolean(),
  mine: z.number().nullable(),
  total: z.number(),
  /** Votes are null until you vote or it closes. */
  options: z.array(z.object({ id: z.number(), label: z.string(), votes: z.number().nullable() })),
});

const removed = z.object({ id: z.string(), removed: z.literal(true), replies: z.number() });

const shown = z.object({
  id: z.string(),
  removed: z.literal(false),
  kind: z.enum(['post', 'reply', 'repost', 'quote']),
  author_id: z.string(),
  body: z.string(),
  created_at: z.string(),
  edited: z.boolean(),
  parent_id: z.string().nullable(),
  news: news.nullable(),
  quote: quote.nullable(),
  // Absent in copies kept on the phone before polls and saving.
  poll: poll.nullable().default(null),
  media: media.nullable().default(null),
  /** The group made from this post, when you may read it. */
  chat: z.object({ id: z.string(), title: z.string().nullable() }).nullable().default(null),
  saved: z.boolean().default(false),
  replies: z.number(),
  reposts: z.number(),
  likes: z.number(),
  liked: z.boolean(),
  emoji: z.string().nullable(),
  reposted: z.boolean(),
  likers: z.array(z.string()),
});

const card = z.union([removed, shown]);

const talk = z.object({ replies: z.number(), reposts: z.number(), faces: z.array(z.string()), people: z.number() });

export const feedSchema = z.array(
  z.object({
    id: z.string(),
    at: z.string(),
    reposted_by: z.string().nullable(),
    post: card,
    preview: card.nullable(),
    others: z.array(z.string()).nullable(),
    talk: talk.nullable(),
  }),
);

export const threadSchema = z
  .object({ root: card, replies: z.array(z.union([removed.extend({ depth: z.number() }), shown.extend({ depth: z.number() })])) })
  .nullable();

export const searchSchema = z.object({ posts: feedSchema, members: z.array(z.string()), spelling: z.string().nullable() });

export const trendSchema = z.array(z.object({ tag: z.string(), posts: z.number(), faces: z.array(z.string()) }));

export const tagInfoSchema = z.object({
  posts: z.number(),
  shown: z.string().nullable(),
  started_by: z.string().nullable(),
  started_at: z.string().nullable(),
});

export const suggestionSchema = z.array(z.object({ id: z.string(), why: z.string() }));

const reported = z.object({ id: z.string(), reporter_id: z.string(), member_id: z.string(), at: z.string() });

export const reportsSchema = z.object({
  open: z.array(
    reported.extend({
      reason: z.string(),
      note: z.string(),
      post: z.object({ id: z.string(), body: z.string(), created_at: z.string() }).nullable(),
    }),
  ),
  earlier: z.array(reported.extend({ post: z.boolean(), outcome: z.enum(['removed', 'kept', 'gone']) })),
});

export type Poll = z.infer<typeof poll>;
export type Media = z.infer<typeof media>;

export const waitingSchema = z.object({ count: z.number(), authors: z.array(z.string()) });

export type Card = z.infer<typeof card>;
export type Shown = z.infer<typeof shown>;
export type FeedItem = z.infer<typeof feedSchema>[number];
export type Thread = NonNullable<z.infer<typeof threadSchema>>;
export type Talk = z.infer<typeof talk>;

const pageSize = 20;

/** Where the next page starts, or none when this one was the last. */
export function nextPage(page: FeedItem[]): { before: string; beforeId: string } | undefined {
  const last = page[page.length - 1];
  return page.length === pageSize && last ? { before: last.at, beforeId: last.id } : undefined;
}

/** What a tap on the heart or a reaction does, before the server answers. */
export function liked(post: Shown, emoji: string | null): Shown {
  const mine = post.liked;
  const same = mine && post.emoji === emoji;
  if (same) return { ...post, liked: false, emoji: null, likes: post.likes - 1 };
  return { ...post, liked: true, emoji, likes: post.likes + (mine ? 0 : 1) };
}

/** Changes one post wherever it sits in a feed or a thread. Other data is left as it is. */
export function patch<T>(data: T, id: string, change: (post: Shown) => Shown): T {
  if (Array.isArray(data)) return data.map((item) => patch(item, id, change)) as T;
  if (!data || typeof data !== 'object') return data;
  const record = data as Record<string, unknown>;
  const next = record.id === id && record.removed === false && 'likes' in record ? change(record as Shown) : record;
  return Object.fromEntries(Object.entries(next).map(([key, value]) => [key, patch(value, id, change)])) as T;
}

/** The lost connection a phone reports, as opposed to a refusal from the server. */
export const isOffline = (error: unknown): boolean =>
  /network request failed|failed to fetch|fetch failed|network error|timed out/i.test(String((error as { message?: unknown })?.message ?? ''));

/** The database itself said no to the post, so sending again would get the same answer. A missing session (42501) is not that. */
export const isRefused = (error: unknown): boolean => /^(P0001|22|23)/.test(String((error as { code?: unknown })?.code ?? ''));

/** A vote shown at once, before the server answers. */
export function voted(post: Shown, option: number): Shown {
  const now = post.poll;
  if (!now || now.closed || now.mine !== null) return post;
  const options = now.options.map((o) => (o.votes === null ? o : { ...o, votes: o.votes + (o.id === option ? 1 : 0) }));
  return { ...post, poll: { ...now, mine: option, total: now.total + 1, options } };
}
