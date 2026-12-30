// What is kept on the phone so Home opens without a connection, and posts waiting to be sent.
import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { feedSchema, type FeedItem } from './cards';

const waiting = z.object({ client: z.string(), body: z.string(), at: z.string() });
export type Waiting = z.infer<typeof waiting>;

// An old feed that no longer reads must not take the waiting posts with it.
const saved = z.object({ member: z.string(), at: z.string(), feed: feedSchema.catch([]), outbox: z.array(waiting) });
type Saved = z.infer<typeof saved>;

const file = () => new File(Paths.document, 'feed.json');
let held: Saved | null = null;
const listeners = new Set<() => void>();

function read(): Saved | null {
  if (held) return held;
  try {
    const target = file();
    if (target.exists) held = saved.parse(JSON.parse(target.textSync()));
  } catch {
    // A broken file is the same as none. The next good fetch writes it again.
  }
  return held;
}

function write(next: Saved | null) {
  held = next;
  try {
    const target = file();
    if (next) target.write(JSON.stringify(next));
    else if (target.exists) target.delete();
  } catch {
    // Without space on the phone the app still works, only not offline.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Only the signed-in member's own copy is ever handed out. */
export function useSaved(member: string | undefined) {
  const all = useSyncExternalStore(subscribe, read);
  return all && all.member === member ? all : null;
}

const blank = (member: string): Saved => {
  const now = read();
  return now && now.member === member ? now : { member, at: new Date().toISOString(), feed: [], outbox: [] };
};

export const keepFeed = (member: string, feed: FeedItem[]) =>
  write({ ...blank(member), at: new Date().toISOString(), feed: feed.slice(0, 20) });

export const hold = (member: string, post: Waiting) => write({ ...blank(member), outbox: [...blank(member).outbox, post] });

export const sent = (member: string, client: string) =>
  write({ ...blank(member), outbox: blank(member).outbox.filter((post) => post.client !== client) });

export const outbox = (member: string): Waiting[] => (read()?.member === member ? (read()?.outbox ?? []) : []);

// The member list is kept too: without it the app cannot say who wrote what, or get past its first screen.
const people = () => new File(Paths.document, 'members.json');
const person = z.looseObject({ id: z.string(), user_id: z.string().nullable() });

export function keepPeople(members: object[]) {
  try {
    people().write(JSON.stringify(members));
  } catch {
    // As above: only offline is lost.
  }
}

/** The kept list, only for someone who is on it: by member id or by account id. */
export function keptPeople<T>(who: string): T[] | null {
  try {
    const target = people();
    if (!target.exists) return null;
    const list = z.array(person).parse(JSON.parse(target.textSync()));
    return list.some((m) => m.id === who || m.user_id === who) ? (list as T[]) : null;
  } catch {
    return null;
  }
}

/** On signing out and on deleting the account. */
export function forget() {
  write(null);
  try {
    if (people().exists) people().delete();
  } catch {
    // The next account is not on the list, so it is never shown it.
  }
}
