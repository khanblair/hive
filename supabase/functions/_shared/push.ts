// A due push, as Expo's push service takes it. It carries words only: the phone would draw a
// notification itself without buttons, so the app draws it. Android is the only client.
export type DuePush = { token: string; title: string; body: string; data: Record<string, unknown>; kind: string };

export const toExpo = (push: DuePush) => ({
  to: push.token,
  priority: "high",
  data: { ...push.data, kind: push.kind, title: push.title, body: push.body } as Record<string, unknown>,
});

/** Expo takes a hundred at a time. */
export const batches = <T>(list: T[], size = 100): T[][] =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
