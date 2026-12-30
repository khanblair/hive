import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { setMute } from '../../data/actions';
import { sinceDay } from '../../data/format';
import { messageFor } from '../../data/messages';
import { refreshAll, setBlock, setWord, useHeld } from '../../data/safety';
import { useWho } from '../../features/feed/use-who';
import { BlockedView, type Held } from '../../features/settings/blocked-view';
import { WordSheet } from '../../features/settings/word-sheet';
import { Failed, Loading } from '../../features/shell/status';

export default function Blocked() {
  const cache = useQueryClient();
  const { me, who } = useWho();
  const held = useHeld(me?.id);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const close = useCallback(() => setAdding(false), []);

  if (held.isError) return <Failed onRetry={() => void held.refetch()} />;
  if (!me || !held.data) return <Loading />;

  const rows = (list: { id: string; at: string }[], verb: string): Held[] =>
    list.flatMap(({ id, at }) => {
      const one = who.get(id);
      return one
        ? [{ id, name: one.name, face: one.face, uri: one.uri, isAgent: one.kind === 'agent', since: `${verb} ${sinceDay(at)}` }]
        : [];
    });
  const run = async (work: () => Promise<unknown>) => {
    try {
      await work();
    } catch (failure) {
      setNote(messageFor(failure));
    }
    await refreshAll(cache);
  };

  return (
    <BlockedView
      blocked={rows(held.data.blocked, 'Blocked')}
      muted={rows(held.data.muted, 'Muted')}
      words={held.data.words}
      onBack={() => router.back()}
      onUnblock={(id) => void run(() => setBlock(me.id, id, false))}
      onUnmute={(id) => void run(() => setMute(me.id, id, false))}
      onUnmuteWord={(word) => void run(() => setWord(me.id, word, false))}
      onAddWord={() => setAdding(true)}
      overlay={
        <>
          {adding ? <WordSheet onClose={close} onAdd={(word) => { close(); void run(() => setWord(me.id, word, true)); }} /> : null}
          {note ? <Toast message={note} onDone={done} /> : null}
        </>
      }
    />
  );
}
