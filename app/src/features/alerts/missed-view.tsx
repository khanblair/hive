// What you missed in one period: a day heading, then one line for each thing that happened.
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { Nothing } from '../feed/feed-states';
import type { SummaryLine } from './summary-card';

type Props = {
  day: string;
  /** For example "07:00 to 19:00, five things". */
  period: string;
  lines: SummaryLine[];
  onBack: () => void;
  onLine: (id: string) => void;
  overlay?: ReactNode;
};

function MissedLine({ line, onPress }: { line: SummaryLine; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={line.text}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: t.v(12), paddingLeft: 16, paddingRight: 14 }}
    >
      <Avatar {...line.face} size={44} />
      <Txt variant="body" style={{ flex: 1 }}>{line.text}</Txt>
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}

/** Rows sit under one another with hairlines that start after the face. */
export function MissedView({ day, period, lines, onBack, onLine, overlay }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Alerts" nav={{ title: 'What you missed', back: 'Alerts', onBack }} overlay={overlay}>
      <View style={{ paddingHorizontal: 16, paddingTop: t.v(12), paddingBottom: t.v(16) }}>
        <Txt variant="largeTitle" accessibilityRole="header">{day}</Txt>
        <Txt variant="body" tone="textMuted">{period}</Txt>
      </View>
      <Hairline inset={0} />
      {lines.length ? (
        lines.map((line, i) => (
          <Fragment key={line.id}>
            {i ? <Hairline inset={60} /> : null}
            <MissedLine line={line} onPress={() => onLine(line.id)} />
          </Fragment>
        ))
      ) : (
        <Nothing line="Nothing big today" />
      )}
      <Hairline inset={0} />
    </Screen>
  );
}
