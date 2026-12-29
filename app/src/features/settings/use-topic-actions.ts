import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { messageFor } from '../../data/messages';
import { addFeed, fetchTopic, removeSource, removeTopic, type Source } from '../../data/news';

const whyNot = (failure: unknown) =>
  (failure as { code?: string }).code === '23505' ? 'This topic already has that feed.' : messageFor(failure);

export type TopicOpen = { kind: 'feed' } | { kind: 'remove' } | { kind: 'source'; source: Source } | null;

/** What can be done to one topic, and what is open over its screen. */
export function useTopicActions(id: string) {
  const cache = useQueryClient();
  const [open, setOpen] = useState<TopicOpen>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const done = useCallback(() => setToast(null), []);
  const close = useCallback(() => setOpen(null), []);
  const show = (next: TopicOpen) => {
    setError(null);
    setOpen(next);
  };
  const reload = () => Promise.all(['topics', 'sources'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const run = async (work: () => Promise<unknown>) => {
    try {
      await work();
    } catch (failure) {
      setToast(messageFor(failure));
    }
    await reload();
  };
  const retry = async () => {
    setBusy(true);
    await run(() => fetchTopic(id));
    setBusy(false);
  };
  const add = async (address: string) => {
    try {
      await addFeed(id, address);
    } catch (failure) {
      setError(whyNot(failure));
      return;
    }
    close();
    await reload();
    await retry();
  };
  const remove = (source: string) => (close(), void run(() => removeSource(source)));
  const drop = async () => {
    close();
    try {
      await removeTopic(id);
      await reload();
      router.back();
    } catch (failure) {
      setToast(messageFor(failure));
    }
  };

  return { open, show, close, error, toast, done, busy, retry, add, remove, drop };
}
