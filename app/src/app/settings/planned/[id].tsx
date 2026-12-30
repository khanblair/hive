import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../../components/ui/action-sheet';
import { day } from '../../../data/format';
import { useHiveChange, useHiveSettings } from '../../../data/hive';
import { supabase } from '../../../data/supabase';
import { facesOf } from '../../../features/feed/to-post';
import { useWho } from '../../../features/feed/use-who';
import { dateKey, everyDay, skipping } from '../../../features/schedule/labels';
import { PlannedDetailView } from '../../../features/schedule/planned-detail-view';
import { Failed, Loading } from '../../../features/shell/status';

export default function PlannedDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const settings = useHiveSettings();
  const change = useHiveChange();
  const { who } = useWho();
  const [asking, setAsking] = useState(false);
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  const held = settings.data?.planned.find((p) => p.id === id);
  if (!held) return <Loading />;
  const skip = skipping(held);
  const next = held.next ? dateKey(new Date(held.next)) : null;
  const shown = skip ?? next;
  const save = (patch: { skip?: string | null; paused?: boolean }) => change.mutate(() => supabase.rpc('save_planned', { p: { id, ...patch } }));
  return (
    <View style={{ flex: 1 }}>
      <PlannedDetailView
        title={held.title ?? held.topic}
        topic={held.topic}
        who={facesOf(who, held.agents.slice(0, 3))}
        when={held.days.length === 1 ? `Every ${everyDay(held.days).replace(/s$/, '')}` : everyDay(held.days)}
        time={`${held.starts}, ${held.minutes} min`}
        group={held.title ?? 'Group'}
        nextDate={shown ? day(`${shown}T12:00:00`) : null}
        skip={!!skip}
        paused={held.paused}
        onBack={() => router.back()}
        onEdit={() => router.push({ pathname: '/settings/planned/new', params: { id } })}
        onSkip={(on) => save({ skip: on ? next : null })}
        onPause={(paused) => save({ paused })}
        onDelete={() => setAsking(true)}
      />
      {asking ? (
        <ActionSheet
          title="Delete this planned chat? The group and its messages stay."
          onClose={() => setAsking(false)}
          actions={[{ label: 'Delete', destructive: true, onPress: () => {
            change.mutate(() => supabase.rpc('delete_planned', { p_id: id }), { onSuccess: () => router.back() });
            setAsking(false);
          } }]}
        />
      ) : null}
    </View>
  );
}
