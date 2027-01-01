// What a check for updates leads to, and what of a release is worth reading.
import type { UpdateState } from './updates';

/** After a tap on "Check now": the sheet for a downloaded one, or a word that there is none. */
export function afterCheck(status: UpdateState['status']): 'offer' | 'newest' | null {
  if (status === 'ready') return 'offer';
  return status === 'current' ? 'newest' : null;
}

/** The first few lines of a release's notes, without GitHub's marks or its compare link. */
export const releaseNotes = (body: string | null): string[] =>
  (body ?? '')
    .split('\n')
    .filter((line) => !line.includes('**Full Changelog**'))
    .map((line) => line.replace(/^[-*#\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 4);
