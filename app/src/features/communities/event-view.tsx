// One event: when and where, your answer, everyone else's, and the phone's calendar.
import { CalendarPlus, Check, Clock, MessagesSquare } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import type { Answer } from './event-card';

export type EventViewProps = {
  title: string;
  community: string;
  weekday: string;
  date: number;
  hours: string;
  day: string;
  chat?: { title: string; onPress: () => void };
  startedBy: Face;
  about: string;
  answer?: Answer;
  onAnswer?: (answer: Answer) => void;
  answers: { label: Answer; faces: Face[]; count: number }[];
  past?: boolean;
  inCalendar: boolean;
  onCalendar: () => void;
  onBack: () => void;
  overlay?: ReactNode;
};

const choices: Answer[] = ['Going', 'Maybe', 'No'];

export function EventView(props: EventViewProps) {
  const t = useTheme();
  const { title, community, weekday, date, hours, day, chat, startedBy, about, answer, onAnswer, answers, past, inCalendar, onCalendar, onBack, overlay } = props;
  const icon = (Icon: typeof Clock) => <Icon size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />;
  return (
    <Screen nav={{ title: 'Event', back: 'Community', onBack }} overlay={overlay}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ width: 58, height: 64, borderRadius: t.corner.card, borderWidth: 1, borderColor: t.c.line, backgroundColor: t.c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Txt variant="caption" weight="600" tone="danger">{weekday}</Txt>
            <Txt variant="title">{date}</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="title" accessibilityRole="header">{title}</Txt>
            <Txt variant="subheadline" tone="textMuted">{community}</Txt>
          </View>
        </View>
        <Group inset={48}>
          <Row title={hours} sub={day} leading={icon(Clock)} />
          {chat ? <Row title={`In ${chat.title}`} sub="Nobody has to travel" leading={icon(MessagesSquare)} onPress={chat.onPress} /> : null}
          <Row title={`Started by ${startedBy.name}`} leading={<Avatar {...startedBy} size={24} />} />
        </Group>
        {about ? <Txt>{about}</Txt> : null}
        {past ? <Txt variant="subheadline" tone="textMuted">This event has ended.</Txt> : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {choices.map((choice) => (
              <Button
                key={choice}
                label={choice}
                icon={answer === choice ? Check : undefined}
                variant={answer === choice ? 'filled' : 'outline'}
                onPress={() => onAnswer?.(choice)}
                style={{ flex: 1, paddingHorizontal: 8 }}
              />
            ))}
          </View>
        )}
        <View>
          <GroupLabel>Answers</GroupLabel>
          <Group>
            {answers.map((row) => (
              <View key={row.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 16 }}>
                <Txt style={{ width: 64 }}>{row.label}</Txt>
                <View style={{ flex: 1 }}>{row.faces.length ? <AvatarStack faces={row.faces} size={28} ring={t.c.surface} /> : null}</View>
                <Txt tone="textMuted" tabular>{row.count}</Txt>
              </View>
            ))}
          </Group>
        </View>
        {past ? null : (
          <Button
            label={inCalendar ? 'In your phone calendar' : 'Add to phone calendar'}
            icon={CalendarPlus}
            variant={answer === 'Going' || inCalendar ? 'tinted' : 'plain'}
            onPress={inCalendar ? undefined : onCalendar}
          />
        )}
      </View>
    </Screen>
  );
}
