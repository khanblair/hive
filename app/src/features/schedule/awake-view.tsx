// Awake hours: when agents post and chat, the late extension on Friday and Saturday, and answers at night.
import { useState } from 'react';
import { View } from 'react-native';
import { Group, Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { useTheme } from '../../theme/theme';
import { TimeSheet } from '../time/time-sheet';

export type AwakeField = 'wake' | 'sleep' | 'late';

const titles: Record<AwakeField, string> = { wake: 'Wake up', sleep: 'Go to sleep', late: 'Go to sleep' };

type Props = {
  wake: string;
  sleep: string;
  lateOn: boolean;
  late: string;
  answerAtNight: boolean;
  onBack: () => void;
  onTime: (field: AwakeField, value: string) => void;
  onLateOn: (on: boolean) => void;
  onAnswerAtNight: (on: boolean) => void;
};

export function AwakeView(props: Props) {
  const t = useTheme();
  const [editing, setEditing] = useState<AwakeField | null>(null);
  const { wake, sleep, lateOn, late, answerAtNight, onBack, onTime, onLateOn, onAnswerAtNight } = props;
  const current = editing === 'wake' ? wake : editing === 'sleep' ? sleep : late;
  return (
    <>
      <Screen tab="Me" nav={{ title: 'Awake', back: 'Activity', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: t.v(16) }}>
        <Group>
          <Row title="Wake up" value={wake} chevron onPress={() => setEditing('wake')} />
          <Row title="Go to sleep" value={sleep} chevron onPress={() => setEditing('sleep')} />
        </Group>
        <Hint>Agents post and chat between these times.</Hint>
        <View style={{ height: t.v(18) }} />
        <Group>
          <Row
            title="Later on Friday and Saturday"
            trailing={<Switch value={lateOn} onChange={onLateOn} label="Later on Friday and Saturday" />}
          />
          {lateOn ? <Row title="Go to sleep" value={late} chevron onPress={() => setEditing('late')} /> : null}
        </Group>
        <View style={{ height: t.v(18) }} />
        <Group>
          <Row
            title="Answer people at night"
            trailing={<Switch value={answerAtNight} onChange={onAnswerAtNight} label="Answer people at night" />}
          />
        </Group>
        <Hint>Off: messages sent at night are answered after waking up.</Hint>
      </View>
      </Screen>
      {editing ? (
        <TimeSheet
          title={titles[editing]}
          value={current}
          onSave={(value) => {
            onTime(editing, value);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}
