import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Answer = 'Going' | 'Maybe' | 'No';

export type HiveEvent = {
  title: string;
  weekday: string;
  date: number;
  when: string;
  faces: Face[];
  going: number;
  maybe: number;
  past?: boolean;
  answer?: Answer;
};

const answers: Answer[] = ['Going', 'Maybe', 'No'];

export function EventCard({ event, onAnswer }: { event: HiveEvent; onAnswer?: (answer: Answer) => void }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface, paddingVertical: t.v(14), paddingHorizontal: 16 }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <View style={{ width: 44, alignItems: 'center' }}>
          <Txt variant="caption" weight="600" tone={event.past ? 'textMuted' : 'danger'} tabular>{event.weekday}</Txt>
          <Txt variant="title">{event.date}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="headline">{event.title}</Txt>
          <Txt variant="footnote" tone="textMuted">{event.when}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <AvatarStack faces={event.faces} ring={t.c.surface} />
            <Txt variant="footnote" tone="textMuted">
              {event.past ? `${event.going} went` : `${event.going} going, ${event.maybe} maybe`}
            </Txt>
          </View>
        </View>
      </View>
      {event.past ? null : (
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
          {answers.map((answer) => (
            <Button
              key={answer}
              label={answer}
              icon={event.answer === answer ? Check : undefined}
              variant={event.answer === answer ? 'filled' : 'outline'}
              onPress={() => onAnswer?.(answer)}
              style={{ flex: 1, paddingHorizontal: 8 }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
