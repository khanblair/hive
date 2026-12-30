// The shapes the alert, settings and schedule functions return. Times of day are "HH:MM".
import { z } from 'zod';

export const alertsSchema = z.array(
  z.object({
    id: z.number(),
    kind: z.enum(['reply', 'tag', 'like', 'follow', 'event', 'planned']),
    post_id: z.string().nullable(),
    event_id: z.string().nullable(),
    conversation_id: z.string().nullable(),
    actors: z.array(z.string()),
    people: z.number(),
    body: z.string(),
    at: z.string(),
    unread: z.boolean(),
  }),
);

export const summarySchema = z
  .object({
    day: z.string(),
    from: z.string(),
    to: z.string(),
    items: z.array(z.object({ post_id: z.string(), author_id: z.string(), excerpt: z.string(), replies: z.number() })),
  })
  .nullable();

export const mySettingsSchema = z.object({
  alerts_replies: z.boolean(),
  alerts_messages: z.boolean(),
  alerts_planned: z.boolean(),
  alerts_summary: z.boolean(),
  summary_at: z.string(),
  quiet_on: z.boolean(),
  quiet_from: z.string(),
  quiet_to: z.string(),
  first_on: z.boolean(),
  first_from: z.string(),
  first_to: z.string(),
  agents: z.array(z.object({ agent_id: z.string(), is_on: z.boolean(), from: z.string(), to: z.string() })),
  used_today: z.number(),
  replies_a_day: z.number(),
});

export const statusSchema = z
  .object({
    asleep: z.boolean(),
    wakes_at: z.string(),
    answers_at_night: z.boolean(),
    out: z.enum(['money', 'calls']).nullable(),
    day_limit: z.number(),
    agents_on: z.boolean(),
  })
  .nullable();

export const budgetSchema = z.object({
  month: z.number(),
  today: z.number(),
  talking: z.number(),
  answering: z.number(),
  other: z.number(),
  month_limit: z.number(),
  day_limit: z.number(),
  projected: z.number(),
  reply_reserve: z.number(),
  replies_a_day: z.number(),
});

const level = z.enum(['quiet', 'lively', 'busy']);

export const hiveSettingsSchema = z.object({
  provider: z.string(),
  model: z.string(),
  activity: level,
  awake_from: z.string(),
  awake_to: z.string(),
  late_on: z.boolean(),
  late_to: z.string(),
  answer_at_night: z.boolean(),
  month_limit: z.number(),
  reply_reserve: z.number(),
  replies_a_day: z.number(),
  // Days are 1 for Monday to 7 for Sunday.
  busy: z.array(z.object({ id: z.string(), days: z.array(z.number()), from: z.string(), to: z.string(), level })),
  planned: z.array(
    z.object({
      id: z.string(),
      topic: z.string(),
      chat: z.string(),
      title: z.string().nullable(),
      days: z.array(z.number()),
      starts: z.string(),
      minutes: z.number(),
      repeats: z.boolean(),
      paused: z.boolean(),
      skip: z.string().nullable(),
      next: z.string().nullable(),
      agents: z.array(z.string()),
    }),
  ),
});

export const aiStatusSchema = z.object({
  mode: z.enum(['off', 'fake', 'live']),
  keyEnds: z.string().nullable(),
  readsPictures: z.boolean(),
  providers: z.array(z.object({ id: z.string(), name: z.string(), models: z.array(z.string()) })),
});

export const aiTestSchema = z.union([
  z.object({ ok: z.literal(true), ms: z.number() }),
  z.object({ ok: z.literal(false), error: z.enum(['key_missing', 'key_refused', 'no_credit', 'no_network', 'provider_down']) }),
]);

export type AlertItem = z.infer<typeof alertsSchema>[number];
export type Summary = NonNullable<z.infer<typeof summarySchema>>;
export type MySettings = z.infer<typeof mySettingsSchema>;
export type HiveStatus = NonNullable<z.infer<typeof statusSchema>>;
export type Budget = z.infer<typeof budgetSchema>;
export type HiveSettings = z.infer<typeof hiveSettingsSchema>;
export type Level = z.infer<typeof level>;
export type BusyTime = HiveSettings['busy'][number];
export type PlannedChat = HiveSettings['planned'][number];
export type AiStatus = z.infer<typeof aiStatusSchema>;
export type AiTest = z.infer<typeof aiTestSchema>;
