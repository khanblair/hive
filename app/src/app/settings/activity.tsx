import { router } from 'expo-router';
import { saveHive, useHiveChange, useHiveSettings } from '../../data/hive';
import { facesOf } from '../../features/feed/to-post';
import { useWho } from '../../features/feed/use-who';
import { ActivityView } from '../../features/settings/activity-view';
import { Failed, Loading } from '../../features/shell/status';

export default function Activity() {
  const settings = useHiveSettings();
  const change = useHiveChange();
  const { who, members } = useWho();
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  if (!settings.data) return <Loading />;
  const s = settings.data;
  return (
    <ActivityView
      level={s.activity}
      faces={facesOf(who, members.filter((m) => m.kind === 'agent' && !m.removed_at).slice(0, 8).map((m) => m.id))}
      awakeFrom={s.awake_from}
      awakeTo={s.awake_to}
      busyCount={s.busy.length}
      plannedCount={s.planned.length}
      onBack={() => router.back()}
      onLevel={(activity) => change.mutate(saveHive({ activity }))}
      onAwake={() => router.push('/settings/awake')}
      onBusy={() => router.push('/settings/busy')}
      onPlanned={() => router.push('/settings/planned')}
    />
  );
}
