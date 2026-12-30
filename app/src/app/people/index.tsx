import { useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { createInvite } from '../../data/actions';
import { day } from '../../data/format';
import { messageFor } from '../../data/messages';
import { useInvites, useMe } from '../../data/queries';
import { useReports } from '../../data/safety';
import { PeopleView } from '../../features/people/people-view';
import { Failed, Loading } from '../../features/shell/status';

export default function People() {
  const cache = useQueryClient();
  const { me, data, isError, refetch } = useMe();
  const invites = useInvites();
  const reports = useReports(me?.role === 'owner');
  const [invite, setInvite] = useState<{ code: string; ends: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const done = useCallback(() => setToast(null), []);
  const closeInvite = useCallback(() => setInvite(null), []);

  if (isError || invites.isError) return <Failed onRetry={() => void Promise.all([refetch(), invites.refetch()])} />;
  if (!me || !data || !invites.data) return <Loading />;
  if (me.role !== 'owner') return <Redirect href="/me" />;

  const people = data.filter((m) => m.kind === 'person' && !m.removed_at);
  // A code may have been used by someone since removed.
  const name = (id: string | null) => data.find((p) => p.id === id)?.name ?? 'someone who left';
  const codes = invites.data.map((row) => {
    const used = !!row.used_at;
    const ended = !used && new Date(row.expires_at) <= new Date();
    return {
      code: row.code,
      sub: used ? `Used by ${name(row.used_by)}` : ended ? `Ended ${day(row.expires_at)}` : `Not used yet. Ends ${day(row.expires_at)}`,
      unused: !used && !ended,
    };
  });

  const share = (code: string) => {
    const row = invites.data.find((r) => r.code === code);
    const ends = invite?.code === code ? invite.ends : row ? day(row.expires_at) : null;
    void Share.share({ message: `Join my Hive. Your code is ${code}. It works once${ends ? ` and ends on ${ends}` : ''}.` });
  };

  const make = async () => {
    setBusy(true);
    try {
      const made = await createInvite();
      setInvite({ code: made.code, ends: day(made.expires_at) });
      await cache.invalidateQueries({ queryKey: ['invites'] });
    } catch (failure) {
      setToast(messageFor(failure));
    }
    setBusy(false);
  };

  return (
    <PeopleView
      people={people.map(({ id, name: who, face, uri, role, created_at }) => ({
        id, name: who, face, uri, sub: role === 'owner' ? 'Owner' : `Joined ${day(created_at)}`, you: id === me.id,
      }))}
      codes={codes}
      busy={busy}
      invite={invite}
      toast={toast}
      onToastDone={done}
      onBack={() => router.back()}
      onPerson={(id) => (id === me.id ? router.dismissTo('/me') : router.push(`/member/${id}`))}
      onInvite={() => void make()}
      onShare={share}
      onCopy={(code) => void Clipboard.setStringAsync(code).then(() => setToast('Code copied'))}
      onCloseInvite={closeInvite}
      reports={reports.data ? (reports.data.open.length ? `${reports.data.open.length} open` : 'None') : null}
      onReports={() => router.push('/people/reports')}
    />
  );
}
