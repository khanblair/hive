import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../../components/ui/action-sheet';
import { Toast } from '../../../components/ui/toast';
import { useChats } from '../../../data/chats';
import { useHiveChange, useHiveSettings } from '../../../data/hive';
import { messageFor } from '../../../data/messages';
import type { PlannedChat } from '../../../data/phase9-cards';
import { supabase } from '../../../data/supabase';
import { useWho } from '../../../features/feed/use-who';
import { PlanChatView, type PlanDraft } from '../../../features/schedule/plan-chat-view';
import { Failed, Loading } from '../../../features/shell/status';

const newGroup = 'New group';

const draftOf = (p: PlannedChat | undefined): PlanDraft =>
  p
    ? { topic: p.topic, agents: p.agents, days: p.days, starts: p.starts, minutes: p.minutes, group: p.title ?? 'Group', repeats: p.repeats }
    : { topic: '', agents: [], days: [5], starts: '20:00', minutes: 45, group: newGroup, repeats: true };

function Form({ held }: { held?: PlannedChat }) {
  const { members } = useWho();
  const chats = useChats();
  const change = useHiveChange();
  const [draft, setDraft] = useState(() => draftOf(held));
  const [chat, setChat] = useState<string | null>(held?.chat ?? null);
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const groups = (chats.data ?? []).filter((c) => c.kind === 'group');
  const save = () => {
    if (!draft.topic.trim()) return setNote('Say what it is about.');
    if (draft.agents.length < 2) return setNote('Choose two agents or more.');
    if (!draft.days.length) return setNote('Pick a day.');
    const { group: _group, ...fields } = draft;
    change.mutate(() => supabase.rpc('save_planned', { p: { ...fields, id: held?.id ?? null, chat } }), {
      onSuccess: () => router.back(),
      onError: (error) => setNote(messageFor(error)),
    });
  };
  const choose = (id: string | null, name: string) => () => {
    setChat(id);
    setDraft((now) => ({ ...now, group: name }));
    setPicking(false);
  };
  return (
    <View style={{ flex: 1 }}>
      <PlanChatView
        draft={draft}
        agents={members.filter((m) => m.kind === 'agent' && !m.removed_at)}
        onDraft={setDraft}
        onCancel={() => router.back()}
        onSave={save}
        onGroup={() => setPicking(true)}
      />
      {picking ? (
        <ActionSheet
          title="Group"
          onClose={() => setPicking(false)}
          actions={[{ label: newGroup, onPress: choose(null, newGroup) }, ...groups.map((g) => ({ label: g.title ?? 'Group', onPress: choose(g.id, g.title ?? 'Group') }))]}
        />
      ) : null}
      {note ? <Toast message={note} onDone={() => setNote(null)} /> : null}
    </View>
  );
}

export default function PlanChat() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const settings = useHiveSettings();
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  if (!settings.data) return <Loading />;
  return <Form held={settings.data.planned.find((p) => p.id === id)} />;
}
