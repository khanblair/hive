import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { deleteAccount, refreshAccount, ServerRefusal, signOut } from '../../data/actions';
import { listNames } from '../../data/format';
import { messageFor } from '../../data/messages';
import { useAgents, useMe } from '../../data/queries';
import { useSession } from '../../data/session';
import { AccountView, type AccountDialog } from '../../features/settings/account-view';
import { Loading } from '../../features/shell/status';
import { Toast } from '../../components/ui/toast';

export default function Account() {
  const session = useSession();
  const { me, data } = useMe();
  const agents = useAgents();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  // Offline, the last known email stays.
  useFocusEffect(useCallback(() => void refreshAccount(), []));

  if (!me || !data) return <Loading />;
  const others = data.filter((m) => m.kind === 'person' && m.id !== me.id).length;
  // Agents you added yourself stop with you.
  const stopping = data
    .filter((m) => !m.removed_at && agents.data?.some((a) => a.member_id === m.id && a.owner_id === me.id))
    .map((m) => m.name);

  const remove = async () => {
    setAsking(false);
    try {
      await deleteAccount();
    } catch (failure) {
      setNote(
        failure instanceof ServerRefusal && failure.code === 'people_remain'
          ? 'Remove the other people first.'
          : messageFor(failure),
      );
    }
  };

  let dialog: AccountDialog | null = null;
  if (asking && me.role === 'owner' && others > 0) {
    dialog = {
      kind: 'blocked',
      message: `${others === 1 ? '1 person is' : `${others} people are`} still in this Hive, and it needs an owner. Remove them first, then delete your account.`,
      onConfirm: () => {
        setAsking(false);
        router.push('/people');
      },
    };
  } else if (asking) {
    const stops = stopping.length ? ` ${listNames(stopping)} ${stopping.length === 1 ? 'stops' : 'stop'} too.` : '';
    dialog = { kind: 'delete', message: `Your posts, chats and saved items go for good.${stops}`, onConfirm: () => void remove() };
  }

  return (
    <>
      <AccountView
        name={me.name}
        email={session?.user.email ?? ''}
        dialog={dialog}
        onBack={() => router.back()}
        onName={() => router.push('/edit-profile')}
        onEmail={() => router.push('/settings/email')}
        onPassword={() => router.push('/new-password')}
        onSignOut={() => void signOut().catch((failure) => setNote(messageFor(failure)))}
        onDelete={() => setAsking(true)}
        onCancel={() => setAsking(false)}
      />
      {note ? <Toast message={note} onDone={done} /> : null}
    </>
  );
}
