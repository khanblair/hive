import { router } from 'expo-router';
import { useState } from 'react';
import { createGroup } from '../data/chats';
import { messageFor } from '../data/messages';
import { NewGroupView, type GroupKind } from '../features/chats/new-group-view';
import { usePicks } from '../features/chats/use-picks';
import { useWho } from '../features/feed/use-who';

export default function NewGroup() {
  const { me } = useWho();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<GroupKind>('Group');
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const picks = usePicks('', me?.id);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const id = await createGroup(name.trim(), chosen, kind === 'Channel');
      router.replace(`/chat/${id}`);
    } catch (failure) {
      setError(messageFor(failure));
      setBusy(false);
    }
  };

  return (
    <NewGroupView
      name={name}
      onName={setName}
      kind={kind}
      onKind={setKind}
      picks={picks}
      chosen={chosen}
      onPick={(id) => setChosen((now) => (now.includes(id) ? now.filter((c) => c !== id) : [...now, id]))}
      onCancel={() => router.back()}
      onCreate={() => void create()}
      busy={busy}
      error={error}
    />
  );
}
