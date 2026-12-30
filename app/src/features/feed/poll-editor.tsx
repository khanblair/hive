// The options of a poll being written.
import { Plus, X } from 'lucide-react-native';
import { View } from 'react-native';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Segmented } from '../../components/ui/segmented';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import type { NewPoll } from '../../data/feed';
import { useTheme } from '../../theme/theme';

const lengths = { '6 hours': 6, '1 day': 24, '3 days': 72 } as const;
type Length = keyof typeof lengths;

export const emptyPoll: NewPoll = { options: ['', ''], hours: 24 };

/** Two to four different options, each with words. */
export function pollReady(poll: NewPoll): boolean {
  const written = poll.options.map((o) => o.trim().toLowerCase()).filter(Boolean);
  return written.length >= 2 && new Set(written).size === written.length;
}

export function PollEditor({ poll, onChange }: { poll: NewPoll; onChange: (poll: NewPoll | null) => void }) {
  const t = useTheme();
  const length = (Object.keys(lengths) as Length[]).find((key) => lengths[key] === poll.hours) ?? '1 day';
  const write = (at: number, value: string) => onChange({ ...poll, options: poll.options.map((o, i) => (i === at ? value : o)) });
  return (
    <View style={{ marginTop: 12, gap: 8 }}>
      {poll.options.map((option, i) => (
        // The place in the list is the only thing an empty option has.
        <TextField key={i} label={`Option ${i + 1}`} value={option} onChangeText={(value) => write(i, value)} maxLength={40} />
      ))}
      {poll.options.length < 4 ? (
        <Press
          onPress={() => onChange({ ...poll, options: [...poll.options, ''] })}
          style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}
        >
          <Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
          <Txt variant="subheadline" weight="600" tone="accent">Add an option</Txt>
        </Press>
      ) : null}
      <Txt variant="footnote" weight="500" tone="textMuted">Ends in</Txt>
      <Segmented options={Object.keys(lengths)} value={length} onChange={(value) => onChange({ ...poll, hours: lengths[value as Length] })} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
        <Txt variant="subheadline" tone="textMuted">Remove poll</Txt>
        <IconButton icon={X} label="Remove poll" onPress={() => onChange(null)} />
      </View>
    </View>
  );
}
