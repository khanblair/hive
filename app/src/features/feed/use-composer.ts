// What a new post keeps while it is written: its draft, a poll, a shared link and Improve.
import { useEffect, useMemo, useState } from 'react';
import type { NewPoll } from '../../data/feed';
import { since } from '../../data/format';
import { dropDraft, keepDraft, readDraft } from '../../data/draft';
import { messageFor } from '../../data/messages';
import { improve } from '../../data/safety';

/** The first web address in what was shared, and the words around it. */
export function splitShared(text: string): { link: string | null; words: string } {
  const link = /\bhttps?:\/\/\S+/i.exec(text)?.[0] ?? null;
  return { link, words: (link ? text.replace(link, '') : text).trim() };
}

/**
 * A draft belongs to a plain new post, never to a quote, an edit or a shared link.
 * `body` is what was left last time, until something else is typed.
 */
export function useDraft(meId: string | undefined, plain: boolean, typed: string | null) {
  const [dropped, setDropped] = useState(false);
  // Read once: what is written while typing must not come back as "the draft".
  const found = useMemo(() => (meId && plain ? readDraft(meId) : null), [meId, plain]);
  useEffect(() => {
    if (meId && plain && typed !== null) keepDraft(meId, typed);
  }, [meId, plain, typed]);
  const drop = () => {
    setDropped(true);
    dropDraft();
  };
  const kept = dropped ? null : found;
  return { body: kept?.body ?? null, from: kept ? since(kept.at) : null, drop };
}

/** Undo puts back exactly the words that were there. */
export function useImprove(value: string, setTyped: (value: string) => void) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ before: string; after: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    if (!value.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const after = await improve(value);
      setTyped(after);
      setDone({ before: value, after: after });
    } catch (failure) {
      setError(messageFor(failure));
    }
    setBusy(false);
  };
  const undo = done && done.after === value ? () => { setTyped(done.before); setDone(null); } : null;
  return { busy, error, run, undo };
}

export function usePoll() {
  const [poll, setPoll] = useState<NewPoll | null>(null);
  return { poll, setPoll };
}
