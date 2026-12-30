// Seven round day buttons, Monday first. A picked day is filled. Also turns a list of days into words.
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const isRun = (days: number[], run: number[]) => days.join() === run.join();

/** Days 1 (Monday) to 7 (Sunday) as words, such as "Every day" or "Friday and Saturday". */
export function daysLabel(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 0) return 'No days picked';
  if (sorted.length === 7) return 'Every day';
  if (isRun(sorted, [1, 2, 3, 4, 5])) return 'Monday to Friday';
  if (isRun(sorted, [6, 7])) return 'Saturday and Sunday';
  const words = sorted.map((day) => names[day - 1]);
  if (words.length === 1) return words[0];
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

type Props = { value: number[]; onChange: (days: number[]) => void };

export function DayPicker({ value, onChange }: Props) {
  const toggle = (day: number) => {
    const next = value.includes(day) ? value.filter((d) => d !== day) : [...value, day];
    onChange(next.sort((a, b) => a - b));
  };
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -4 }}>
      {names.map((name, i) => (
        <DayButton key={name} name={name} letter={letters[i]} on={value.includes(i + 1)} onPress={() => toggle(i + 1)} />
      ))}
    </View>
  );
}

function DayButton({ name, letter, on, onPress }: { name: string; letter: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={`${name}, ${on ? 'on' : 'off'}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      haptic
      onPress={onPress}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        style={{
          width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
          backgroundColor: on ? t.c.accent : undefined,
          borderWidth: on ? 0 : 1,
          borderColor: t.c.control,
        }}
      >
        <Txt variant="subheadline" weight={on ? '600' : '400'} tone={on ? 'onAccent' : 'text'}>
          {letter}
        </Txt>
      </View>
    </Press>
  );
}
