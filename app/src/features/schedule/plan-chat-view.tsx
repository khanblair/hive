// Plan a chat: the topic, who talks, the days, start time, length, group and weekly repeat. The draft lives in the parent.
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Sheet } from '../../components/ui/sheet';
import { Switch } from '../../components/ui/switch';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { TimeSheet } from '../time/time-sheet';
import { AgentPicker, type AgentItem } from './agent-picker';
import { DayPicker } from './day-picker';

export type PlanDraft = {
  topic: string;
  agents: string[];
  days: number[];
  starts: string;
  minutes: number;
  group: string;
  repeats: boolean;
};

type Props = {
  draft: PlanDraft;
  agents: AgentItem[];
  onDraft: (draft: PlanDraft) => void;
  onCancel: () => void;
  onSave: () => void;
  onGroup: () => void;
};

type OpenSheet = 'starts' | 'lasts' | null;

export function PlanChatView({ draft, agents, onDraft, onCancel, onSave, onGroup }: Props) {
  const t = useTheme();
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const set = (patch: Partial<PlanDraft>) => onDraft({ ...draft, ...patch });
  return (
    <>
      <Screen
        nav={{
          title: 'Plan a chat',
          left: (
            <Press label="Cancel" onPress={onCancel} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 }}>
              <Txt variant="body" tone="accent">
                Cancel
              </Txt>
            </Press>
          ),
          right: <Button label="Save" slim onPress={onSave} />,
        }}
      >
        <View style={{ paddingHorizontal: 16, paddingBottom: t.v(16) }}>
        <View style={{ paddingTop: t.v(14) }}>
          <TextField label="What about?" value={draft.topic} onChangeText={(topic) => set({ topic })} />
        </View>
        <View style={{ height: t.v(14) }} />
        <GroupLabel>Who talks</GroupLabel>
        <AgentPicker items={agents} value={draft.agents} onChange={(ids) => set({ agents: ids })} />
        <View style={{ height: t.v(14) }} />
        <DayPicker value={draft.days} onChange={(days) => set({ days })} />
        <View style={{ height: t.v(10) }} />
        <Group>
          <Row title="Starts at" value={draft.starts} chevron onPress={() => setSheet('starts')} />
          <Row title="Lasts" value={`${draft.minutes} min`} chevron onPress={() => setSheet('lasts')} />
          <Row title="Group" value={draft.group} chevron onPress={onGroup} />
          <Row
            title="Repeat weekly"
            trailing={<Switch value={draft.repeats} onChange={(repeats) => set({ repeats })} label="Repeat weekly" />}
          />
        </Group>
        </View>
      </Screen>
      {sheet === 'starts' ? (
        <TimeSheet
          title="Starts at"
          value={draft.starts}
          onSave={(starts) => {
            set({ starts });
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
      {sheet === 'lasts' ? (
        <LengthSheet
          minutes={draft.minutes}
          onPick={(minutes) => {
            set({ minutes });
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </>
  );
}

const lengths = [15, 30, 45, 60, 90];

function LengthSheet({ minutes, onPick, onClose }: { minutes: number; onPick: (minutes: number) => void; onClose: () => void }) {
  return (
    <Sheet title="Lasts" action={null} onClose={onClose}>
      <Group>
        {lengths.map((m) => (
          <Row key={m} title={`${m} min`} value={m === minutes ? 'Picked' : undefined} onPress={() => onPick(m)} />
        ))}
      </Group>
    </Sheet>
  );
}
