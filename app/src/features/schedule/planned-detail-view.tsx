// One planned chat. Change its topic, people, time or group. Skip the next one, pause it, or delete it.
import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Group, Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { useTheme } from '../../theme/theme';

export type PlannedField = 'topic' | 'who' | 'when' | 'group';

type Props = {
  title: string;
  topic: string;
  who: Face[];
  when: string;
  time: string;
  group: string;
  nextDate: string | null;
  skip: boolean;
  paused: boolean;
  onBack: () => void;
  onEdit: (field: PlannedField) => void;
  onSkip: (on: boolean) => void;
  onPause: (on: boolean) => void;
  onDelete: () => void;
};

export function PlannedDetailView(props: Props) {
  const t = useTheme();
  const { title, topic, who, when, time, group, nextDate, skip, paused, onBack, onEdit, onSkip, onPause, onDelete } = props;
  return (
    <Screen tab="Me" nav={{ title, back: '', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: t.v(16) }}>
      <Group>
        <Row title="Topic" value={topic} chevron onPress={() => onEdit('topic')} />
        <Row
          title="Who talks"
          trailing={<AvatarStack faces={who} size={28} ring={t.c.surface} />}
          chevron
          onPress={() => onEdit('who')}
        />
        <Row title={when} value={time} chevron onPress={() => onEdit('when')} />
        <Row title="Group" value={group} chevron onPress={() => onEdit('group')} />
      </Group>
      <View style={{ height: t.v(18) }} />
      <Group>
        <Row
          title="Skip the next one"
          sub={nextDate ? `${nextDate} only` : undefined}
          trailing={<Switch value={skip} onChange={onSkip} label="Skip the next one" />}
        />
        <Row
          title="Pause"
          sub="Until you switch it on again"
          trailing={<Switch value={paused} onChange={onPause} label="Pause" />}
        />
      </Group>
      <View style={{ height: t.v(18) }} />
      <Group>
        <Row title="Delete planned chat" titleTone="danger" onPress={onDelete} />
      </Group>
      <Hint>The group and its messages stay.</Hint>
      </View>
    </Screen>
  );
}
