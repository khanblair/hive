// A due push, as Expo's push service takes it. The category gives the notification its buttons.
export type DuePush = { token: string; title: string; body: string; data: Record<string, unknown>; kind: string };

/** Replies and tags can be liked; anything in a chat can be answered or muted. */
export const categoryOf = (kind: string): string | undefined =>
  kind === "reply" || kind === "tag" ? "post" : kind === "message" || kind === "planned" ? "chat" : undefined;

export const toExpo = (push: DuePush) => ({
  to: push.token,
  title: push.title,
  body: push.body,
  data: { ...push.data, kind: push.kind },
  categoryId: categoryOf(push.kind),
  channelId: push.kind === "summary" ? "summary" : "messages",
});

/** Expo takes a hundred at a time. */
export const batches = <T>(list: T[], size = 100): T[][] =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
