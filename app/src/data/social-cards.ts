// The shapes the chat, story and community functions return.
import { z } from 'zod';
import { feedSchema, media } from './cards';

const kind = z.enum(['dm', 'group', 'channel']);

export const chatsSchema = z.array(
  z.object({
    id: z.string(),
    kind,
    title: z.string().nullable(),
    at: z.string(),
    member_ids: z.array(z.string()),
    members: z.number(),
    last: z
      .object({ author_id: z.string(), system: z.boolean(), body: z.string().nullable(), picture: z.boolean(), post: z.boolean() })
      .nullable(),
    unread: z.number(),
    read: z.boolean().nullable(),
    pinned: z.boolean(),
    muted: z.boolean(),
    archived: z.boolean(),
    typing: z.array(z.string()),
    online: z.boolean(),
  }),
);

const gone = z.object({ id: z.string(), author_id: z.string(), at: z.string(), deleted: z.literal(true), system: z.boolean() });

const written = z.object({
  id: z.string(),
  author_id: z.string(),
  at: z.string(),
  deleted: z.literal(false),
  system: z.boolean(),
  body: z.string(),
  opened: z.boolean(),
  forwarded: z.boolean(),
  reply: z.object({ id: z.string(), author_id: z.string(), body: z.string().nullable() }).nullable(),
  media: media.nullable(),
  // A shared post, as the feed returns one. Read loosely: a removed one is only its id.
  post: z
    .object({ id: z.string(), removed: z.boolean(), author_id: z.string().optional(), body: z.string().optional(), media: media.nullable().optional() })
    .nullable(),
  story: z.object({ author_id: z.string(), body: z.string().nullable() }).nullable(),
  reactions: z.array(z.object({ emoji: z.string(), count: z.number(), mine: z.boolean() })),
  failed: z.boolean(),
});

export const chatSchema = z.object({
  id: z.string(),
  kind,
  title: z.string().nullable(),
  created_by: z.string().nullable(),
  created_at: z.string(),
  from_author: z.string().nullable(),
  role: z.enum(['admin', 'member']).nullable(),
  muted: z.boolean(),
  pinned: z.boolean(),
  can_write: z.boolean(),
  planned: z.object({ until: z.string(), days: z.array(z.number()), starts: z.string() }).nullable().default(null),
  limit_reached: z.boolean(),
  members: z.array(z.object({ id: z.string(), role: z.enum(['admin', 'member']), read_at: z.string(), online: z.boolean() })),
  typing: z.array(z.string()),
  messages: z.array(z.discriminatedUnion('deleted', [gone, written])),
});

export const chatHitsSchema = z.array(z.object({ id: z.string(), snippet: z.string().nullable() }));

export const storyRowSchema = z.array(z.object({ member_id: z.string(), count: z.number(), fresh: z.boolean(), yours: z.boolean() }));

export const storiesSchema = z.array(
  z.object({
    id: z.string(),
    body: z.string(),
    created_at: z.string(),
    media: media.nullable(),
    seen: z.boolean(),
    emoji: z.string().nullable(),
  }),
);

export const viewersSchema = z.array(z.object({ member_id: z.string(), at: z.string(), emoji: z.string().nullable() }));

export const photosSchema = z.array(z.object({ post_id: z.string(), media }));

const community = z.object({
  id: z.string(),
  name: z.string(),
  about: z.string(),
  banner: z.string().nullable(),
  created_by: z.string().nullable(),
  members: z.number(),
  joined: z.boolean(),
});

export const eventSchema = z.object({
  id: z.string(),
  title: z.string(),
  about: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  created_by: z.string().nullable(),
  community: z.object({ id: z.string(), name: z.string() }),
  chat: z.object({ id: z.string(), title: z.string().nullable() }).nullable(),
  going: z.array(z.string()),
  maybe: z.array(z.string()),
  no: z.array(z.string()),
  mine: z.enum(['going', 'maybe', 'no']).nullable(),
});

export const communitiesSchema = z.array(community);
export const communitySchema = community.extend({ events: z.array(eventSchema), posts: feedSchema });

export type ChatItem = z.infer<typeof chatsSchema>[number];
export type ChatDetail = z.infer<typeof chatSchema>;
export type ChatMessage = ChatDetail['messages'][number];
export type StoryHead = z.infer<typeof storyRowSchema>[number];
export type Story = z.infer<typeof storiesSchema>[number];
export type Community = z.infer<typeof communitiesSchema>[number];
export type HiveEvent = z.infer<typeof eventSchema>;
export type EventAnswer = NonNullable<HiveEvent['mine']>;
