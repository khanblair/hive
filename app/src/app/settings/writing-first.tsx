import { router } from 'expo-router';
import { useState } from 'react';
import { ActionSheet } from '../../components/ui/action-sheet';
import { useHiveChange, useMySettings, useSaveMySettings } from '../../data/hive';
import type { MySettings } from '../../data/phase9-cards';
import { supabase } from '../../data/supabase';
import { useWho } from '../../features/feed/use-who';
import { WritingFirstView } from '../../features/settings/writing-first-view';
import { Failed, Loading } from '../../features/shell/status';
import { TimeSheet } from '../../features/time/time-sheet';

type Open =
  | { kind: 'time'; key: 'first_from' | 'first_to' }
  | { kind: 'add' }
  | { kind: 'agent'; id: string }
  | { kind: 'agent-time'; id: string; key: 'from' | 'to' }
  | null;

type Props = { mine: MySettings; open: Open; setOpen: (open: Open) => void };

/** Whatever is open on top of the page: a time wheel or a list to choose from. */
function Sheets({ mine, open, setOpen }: Props) {
  const save = useSaveMySettings();
  const change = useHiveChange();
  const { members } = useWho();
  const close = () => setOpen(null);
  if (!open) return null;
  if (open.kind === 'time') {
    return (
      <TimeSheet
        title={open.key === 'first_from' ? 'From' : 'To'}
        value={mine[open.key]}
        onSave={(value) => {
          save.mutate({ [open.key]: value });
          close();
        }}
        onClose={close}
      />
    );
  }
  if (open.kind === 'add') {
    const taken = new Set(mine.agents.map((a) => a.agent_id));
    const others = members.filter((m) => m.kind === 'agent' && !m.removed_at && !taken.has(m.id));
    return <ActionSheet title="Which agent?" onClose={close} actions={others.map((m) => ({ label: m.name, onPress: () => setOpen({ kind: 'agent', id: m.id }) }))} />;
  }
  const held = mine.agents.find((a) => a.agent_id === open.id) ?? { is_on: true, from: mine.first_from, to: mine.first_to };
  const set = (patch: { p_on: boolean | null; p_from?: string; p_to?: string }) => {
    change.mutate(() => supabase.rpc('set_first_time', { p_agent: open.id, p_from: held.from, p_to: held.to, ...patch } as never));
    close();
  };
  if (open.kind === 'agent-time') {
    const key = open.key;
    return <TimeSheet title={key === 'from' ? 'From' : 'To'} value={held[key]} onSave={(value) => set({ p_on: true, [`p_${key}`]: value })} onClose={close} />;
  }
  return (
    <ActionSheet
      title={members.find((m) => m.id === open.id)?.name ?? 'Agent'}
      onClose={close}
      actions={[
        { label: `From ${held.from}`, onPress: () => setOpen({ kind: 'agent-time', id: open.id, key: 'from' }) },
        { label: `To ${held.to}`, onPress: () => setOpen({ kind: 'agent-time', id: open.id, key: 'to' }) },
        { label: 'Never', onPress: () => set({ p_on: false }) },
        { label: 'Same as everyone', onPress: () => set({ p_on: null }) },
      ]}
    />
  );
}

export default function WritingFirst() {
  const mine = useMySettings();
  const save = useSaveMySettings();
  const { who } = useWho();
  const [open, setOpen] = useState<Open>(null);
  if (mine.isError && !mine.data) return <Failed onRetry={() => void mine.refetch()} />;
  if (!mine.data) return <Loading />;
  const s = mine.data;
  const agents = s.agents.map((a) => {
    const found = who.get(a.agent_id);
    return { id: a.agent_id, name: found?.name ?? 'Agent', face: found?.face, uri: found?.uri, on: a.is_on, from: a.from, to: a.to };
  });
  return (
    <WritingFirstView
      on={s.first_on}
      from={s.first_from}
      to={s.first_to}
      agents={agents}
      onBack={() => router.back()}
      onOn={(value) => save.mutate({ first_on: value })}
      onPickFrom={() => setOpen({ kind: 'time', key: 'first_from' })}
      onPickTo={() => setOpen({ kind: 'time', key: 'first_to' })}
      onPickAgent={(id) => setOpen({ kind: 'agent', id })}
      onAddAgent={() => setOpen({ kind: 'add' })}
      overlay={<Sheets mine={s} open={open} setOpen={setOpen} />}
    />
  );
}
