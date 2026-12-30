import { Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Group, Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';
import { TopicRow } from './topic-row';

export type NewsTopic = { id: string; name: string; sources: string; on: boolean; failing: boolean };

type Props = {
  topics: NewsTopic[];
  /** Only the Hive owner adds topics and looks at sources. */
  owner: boolean;
  onBack: () => void;
  onToggle: (id: string, on: boolean) => void;
  onOpen: (id: string) => void;
  onAdd: () => void;
  overlay?: ReactNode;
};

export function NewsTopicsView({ topics, owner, onBack, onToggle, onOpen, onAdd, overlay }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Topics', back: 'Settings', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: 16 }}>
        <Group>
          {topics.map((topic) => (
            <TopicRow
              key={topic.id}
              name={topic.name}
              sources={topic.sources}
              failing={topic.failing}
              on={topic.on}
              onChange={(on) => onToggle(topic.id, on)}
              onOpen={owner ? () => onOpen(topic.id) : undefined}
            />
          ))}
        </Group>
        <Hint>Switching a topic off hides its news from you only.</Hint>
        {owner ? (
          <View style={{ marginTop: t.v(18) }}>
            <Group>
              <Row title="Add a topic" leading={<Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />} onPress={onAdd} />
            </Group>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
