import { router } from 'expo-router';
import { useHiveSettings } from '../../../data/hive';
import { facesOf } from '../../../features/feed/to-post';
import { useWho } from '../../../features/feed/use-who';
import { plannedLine } from '../../../features/schedule/labels';
import { PlannedView } from '../../../features/schedule/planned-view';
import { Failed, Loading } from '../../../features/shell/status';

export default function Planned() {
  const settings = useHiveSettings();
  const { who } = useWho();
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  if (!settings.data) return <Loading />;
  return (
    <PlannedView
      items={settings.data.planned.map((p) => ({ id: p.id, title: p.topic, sub: plannedLine(p), paused: p.paused, faces: facesOf(who, p.agents.slice(0, 3)) }))}
      onBack={() => router.back()}
      onOpen={(id) => router.push(`/settings/planned/${id}`)}
      onPlan={() => router.push('/settings/planned/new')}
    />
  );
}
