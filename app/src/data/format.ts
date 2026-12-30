const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "28 December", the way the board writes dates. */
export const day = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getDate()} ${months[date.getMonth()]}`;
};

/** How long ago, as a post shows it. */
export function ago(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const minutes = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (minutes < 1) return 'Now';
  if (minutes < 60) return `${minutes} min`;
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (then.getTime() >= midnight || minutes < 6 * 60) return `${Math.floor(minutes / 60)} h`;
  if (then.getTime() >= midnight - 86_400_000) return 'Yesterday';
  return day(iso);
}

/** "Amara and Nakato", "Amara, Nakato and Sanyu". */
export function listNames(names: string[]): string {
  if (names.length < 2) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export const activityLabel = { low: 'A little', medium: 'Sometimes', high: 'Often' } as const;
export type Activity = keyof typeof activityLabel;

export function interestsLabel(chosen: string[], total: number): string {
  if (!chosen.length) return 'None';
  if (chosen.length === total && total > 1) return 'All topics';
  return chosen.length > 2 ? `${chosen.length} topics` : chosen.join(', ');
}

/** "14:10" today, "28 December" before that. */
export function since(iso: string, now = new Date()): string {
  const then = new Date(iso);
  if (then.toDateString() !== now.toDateString()) return day(iso);
  return `${String(then.getHours()).padStart(2, '0')}:${String(then.getMinutes()).padStart(2, '0')}`;
}

export type SourceKind = 'rss' | 'search';

/** A feed by its address, a search by its words. */
export const sourceTitle = (kind: SourceKind, value: string): string =>
  kind === 'search' ? `Search: "${value}"` : value.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

/** "2 feeds, 1 search". */
export function sourcesLabel(kinds: SourceKind[]): string {
  const count = (kind: SourceKind, one: string, many: string) => {
    const n = kinds.filter((k) => k === kind).length;
    return n ? `${n} ${n === 1 ? one : many}` : null;
  };
  return [count('rss', 'feed', 'feeds'), count('search', 'search', 'searches')].filter(Boolean).join(', ') || 'No sources';
}

const counted = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "31 replies and 5 reposts in 24 hours". */
export function talkLabel(replies: number, reposts: number): string {
  const parts = [replies ? counted(replies, 'reply', 'replies') : null, reposts ? counted(reposts, 'repost', 'reposts') : null];
  return `${listNames(parts.filter((part): part is string => !!part))} in 24 hours`;
}

/** "Kato, Grace and 6 others". Two names at most, then a count. */
export function crowdNames(names: string[], total: number): string {
  if (total <= 2) return listNames(names.slice(0, total));
  return `${names.slice(0, 2).join(', ')} and ${counted(total - 2, 'other', 'others')}`;
}

/** A name a person can be tagged by, typed so far after an @ at the end of the text. */
export const typedTag = (text: string): string | null => /(?:^|\s)@([\p{L}\p{N}_]*)$/u.exec(text)?.[1] ?? null;

/** The text with the typed part swapped for the whole name. */
export const withTag = (text: string, name: string): string => text.replace(/@[\p{L}\p{N}_]*$/u, `@${name} `);
