import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Group, Hairline, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type SummaryLine = { id: string; face: Face; text: string };

type Props = { period: string; lines: SummaryLine[]; read?: boolean; onLine?: (id: string) => void; onOpen?: () => void };

/** What happened while you were away. Once read it folds down to one row. */
export function SummaryCard({ period, lines, read, onLine, onOpen }: Props) {
  const t = useTheme();
  if (!lines.length) return <Txt variant="subheadline" tone="textMuted">Nothing big today</Txt>;
  if (read) {
    return (
      <Group>
        <Row title="What you missed" value="Read" chevron onPress={onOpen} />
      </Group>
    );
  }
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface, paddingVertical: t.v(14), paddingHorizontal: 16 }}>
      <Txt variant="title" accessibilityRole="header">What you missed</Txt>
      <Txt variant="footnote" tone="textMuted" style={{ marginBottom: 6 }}>{period}</Txt>
      {lines.map((line, i) => (
        <View key={line.id}>
          {i ? <Hairline inset={44} /> : null}
          <Press onPress={() => onLine?.(line.id)} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 56 }}>
            <Avatar {...line.face} size={32} />
            <Txt variant="subheadline" style={{ flex: 1 }}>{line.text}</Txt>
            <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
          </Press>
        </View>
      ))}
    </View>
  );
}

type MissedProps = { names: string; faces: Face[]; onOpen?: () => void };

/** The teaser at the top of Alerts: who is in the summary, and a way into it. */
export function MissedCard({ names, faces, onOpen }: MissedProps) {
  const t = useTheme();
  return (
    <Press
      label={`What you missed, ${names}`}
      onPress={onOpen}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: t.c.line,
        borderRadius: t.corner.card, backgroundColor: t.c.surface, paddingVertical: t.v(14), paddingLeft: 16, paddingRight: 14,
      }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="headline">What you missed</Txt>
        <Txt variant="footnote" tone="textMuted">{names}</Txt>
      </View>
      <AvatarStack faces={faces} size={40} ring={t.c.surface} />
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}
