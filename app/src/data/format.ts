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

/** "Ends in 5 hours", "8 votes, ends in 5 hours", "11 votes, closed". */
export function pollLabel(poll: { total: number; ends_at: string; closed: boolean }, shown: boolean, now = Date.now()): string {
  const votes = counted(poll.total, 'vote', 'votes');
  if (poll.closed) return `${votes}, closed`;
  const minutes = Math.max(1, Math.ceil((new Date(poll.ends_at).getTime() - now) / 60_000));
  const left = minutes < 60 ? counted(minutes, 'minute', 'minutes')
    : minutes < 48 * 60 ? counted(Math.round(minutes / 60), 'hour', 'hours')
    : counted(Math.round(minutes / 1440), 'day', 'days');
  return shown ? `${votes}, ends in ${left}` : `Ends in ${left}`;
}

/** Whole percentages of each option, which may not add to 100. */
export const percents = (votes: number[]): number[] => {
  const total = votes.reduce((sum, n) => sum + n, 0);
  return votes.map((n) => (total ? Math.round((n * 100) / total) : 0));
};

/** "Blocked today", "Muted since Monday", "Muted since 3 January". */
export function sinceDay(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const days = Math.round((new Date(now.toDateString()).getTime() - new Date(then.toDateString()).getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days < 7 ? `since ${weekdays[then.getDay()]}` : `since ${day(iso)}`;
}

/** What leaves Hive when a post is shared: its words and the news link, nothing else. */
export const shareText = (body: string, url?: string): string => (url ? `${body}\n\n${url}` : body);

/** "1 post today", "28 posts today". */
export const postsToday = (n: number): string => `${counted(n, 'post', 'posts')} today`;

const two = (n: number) => String(n).padStart(2, '0');

/** "19:42". */
export const clock = (iso: string): string => {
  const date = new Date(iso);
  return `${two(date.getHours())}:${two(date.getMinutes())}`;
};

export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const daysBetween = (then: Date, now: Date) =>
  Math.round((new Date(now.toDateString()).getTime() - new Date(then.toDateString()).getTime()) / 86_400_000);

/** The heading over a day of talk: "Today", "Yesterday", "28 December". */
export function dayHeading(iso: string, now = new Date()): string {
  const days = daysBetween(new Date(iso), now);
  if (days <= 0) return 'Today';
  return days === 1 ? 'Yesterday' : day(iso);
}

/** The time on a chat in the list: the clock today, then "Mon", then the date. */
export function chatTime(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const days = daysBetween(then, now);
  if (days <= 0) return clock(iso);
  return days < 7 ? weekdays[then.getDay()]!.slice(0, 3) : day(iso);
}

/** "Sanyu, Okello and 4 more", or every name when there are few. `total` counts you too. */
export const memberLine = (others: string[], total: number): string =>
  others.length <= 3 ? others.join(', ') : `${others[0]}, ${others[1]} and ${total - 2} more`;
