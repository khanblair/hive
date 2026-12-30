import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../components/ui/action-sheet';
import { useHiveChange, useHiveSettings } from '../../data/hive';
import type { BusyTime } from '../../data/phase9-cards';
import { supabase } from '../../data/supabase';
import { AddBusyTimeSheet, BusyView, type BusyDraft, type BusyField } from '../../features/schedule/busy-view';
import { Failed, Loading } from '../../features/shell/status';

const fresh: BusyDraft = { days: [6, 7], from: '12:00', to: '14:00', level: 'busy' };

type Editing = { id?: string; draft: BusyDraft };

function Editor({ editing, onChange, onDone }: { editing: Editing; onChange: (draft: BusyDraft) => void; onDone: () => void }) {
  const change = useHiveChange();
  const [open, setOpen] = useState<BusyField | null>('from');
  const save = () => {
    const { days, from, to, level } = editing.draft;
    if (days.length && from !== to) {
      change.mutate(() => supabase.rpc('save_busy', { p_days: days, p_from: from, p_to: to, p_level: level, p_id: editing.id }));
    }
    onDone();
  };
  return <AddBusyTimeSheet draft={editing.draft} open={open} onOpen={setOpen} onDraft={onChange} onSave={save} onClose={onDone} />;
}

export default function Busy() {
  const settings = useHiveSettings();
  const change = useHiveChange();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [picked, setPicked] = useState<BusyTime | null>(null);
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  if (!settings.data) return <Loading />;
  const times = settings.data.busy;
  const act = (work: () => void) => () => {
    work();
    setPicked(null);
  };
  return (
    <View style={{ flex: 1 }}>
      <BusyView times={times} onBack={() => router.back()} onAdd={() => setEditing({ draft: fresh })} onOpen={(id) => setPicked(times.find((b) => b.id === id) ?? null)} />
      {editing ? <Editor editing={editing} onChange={(draft) => setEditing({ ...editing, draft })} onDone={() => setEditing(null)} /> : null}
      {picked ? (
        <ActionSheet
          title={`${picked.from} to ${picked.to}`}
          onClose={() => setPicked(null)}
          actions={[
            { label: 'Change', onPress: act(() => setEditing({ id: picked.id, draft: { days: picked.days, from: picked.from, to: picked.to, level: picked.level } })) },
            { label: 'Delete', destructive: true, onPress: act(() => change.mutate(() => supabase.rpc('delete_busy', { p_id: picked.id }))) },
          ]}
        />
      ) : null}
    </View>
  );
}
