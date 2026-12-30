import { useQueryClient } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { messageFor } from '../../data/messages';
import { refreshAll, resolveReport, useReports } from '../../data/safety';
import { useWho } from '../../features/feed/use-who';
import { ReportsView } from '../../features/people/reports-view';
import { toEarlier, toOpen } from '../../features/people/to-report';
import { Failed, Loading } from '../../features/shell/status';

export default function Reports() {
  const cache = useQueryClient();
  const { me, who } = useWho();
  const reports = useReports(me?.role === 'owner');
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);

  if (me && me.role !== 'owner') return <Redirect href="/me" />;
  if (reports.isError) return <Failed onRetry={() => void reports.refetch()} />;
  if (!reports.data) return <Loading />;

  const settle = async (id: string, remove: boolean) => {
    try {
      await resolveReport(id, remove);
      setNote(remove ? 'Post removed' : 'Kept');
    } catch (failure) {
      setNote(messageFor(failure));
    }
    await refreshAll(cache);
  };
  // A person is removed from their profile, which asks first.
  const remove = (id: string) => {
    const report = reports.data.open.find((r) => r.id === id);
    if (report?.post) void settle(id, true);
    else if (report) router.push(`/member/${report.member_id}`);
  };

  return (
    <ReportsView
      open={reports.data.open.map((report) => toOpen(report, who))}
      earlier={reports.data.earlier.map((report) => toEarlier(report, who))}
      onBack={() => router.back()}
      onRemove={remove}
      onKeep={(id) => void settle(id, false)}
      overlay={note ? <Toast message={note} onDone={done} /> : null}
    />
  );
}
