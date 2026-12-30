import { Plus, TriangleAlert } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Group, GroupLabel, Hint, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type TopicSource = { id: string; title: string; note: string; failing: boolean };

type Props = {
  name: string;
  sources: TopicSource[];
  /** Shown when none of the sources works. */
  trouble: string | null;
  busy?: boolean;
  onBack: () => void;
  onRetry: () => void;
  onSource: (id: string) => void;
  onAddFeed: () => void;
  onRemove: () => void;
  overlay?: ReactNode;
};

function Trouble({ text, busy, onRetry }: { text: string; busy?: boolean; onRetry: () => void }) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={{ flexDirection: 'row', gap: 12, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 4, backgroundColor: t.c.surface, borderBottomWidth: 1, borderColor: t.c.line }}
    >
      <TriangleAlert size={20 * t.iconScale} strokeWidth={1.75} color={t.c.warning} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="subheadline" weight="600" tone="warning">No source is working for this topic</Txt>
        <Txt variant="subheadline" style={{ marginTop: 2 }}>{text}</Txt>
        <Press onPress={onRetry} disabled={busy} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <Txt variant="subheadline" weight="600" tone="accent">{busy ? 'Trying' : 'Try again'}</Txt>
        </Press>
      </View>
    </View>
  );
}

/** Where one topic's news comes from. */
export function TopicView(props: Props) {
  const t = useTheme();
  const gap = <View style={{ height: t.v(14) }} />;
  return (
    <Screen tab="Me" nav={{ title: props.name, back: 'Topics', onBack: props.onBack }} overlay={props.overlay}>
      {props.trouble ? <Trouble text={props.trouble} busy={props.busy} onRetry={props.onRetry} /> : null}
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: 16 }}>
        {props.sources.length ? (
          <>
            <GroupLabel>Sources</GroupLabel>
            <Group>
              {props.sources.map((source) => (
                <Row
                  key={source.id}
                  title={source.title}
                  sub={source.note}
                  subTone={source.failing ? 'warning' : 'textMuted'}
                  minHeight={62}
                  chevron
                  leading={source.failing ? <TriangleAlert size={20 * t.iconScale} strokeWidth={1.75} color={t.c.warning} /> : null}
                  onPress={() => props.onSource(source.id)}
                />
              ))}
            </Group>
            {gap}
          </>
        ) : null}
        <Group>
          <Row title="Add a feed" leading={<Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />} onPress={props.onAddFeed} />
        </Group>
        {gap}
        <Group>
          <Row title="Remove topic" titleTone="danger" onPress={props.onRemove} />
        </Group>
        <Hint>Old posts stay.</Hint>
      </View>
    </Screen>
  );
}
