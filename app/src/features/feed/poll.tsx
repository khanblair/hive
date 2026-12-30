import { CircleCheck } from 'lucide-react-native';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type PollOption = {
  label: string;
  percent?: number;
  /** The one you voted for. */
  mine?: boolean;
  /** The one in front. */
  lead?: boolean;
};

/** Buttons until there are results to show, then bars. */
export function Poll({ options, footer, onVote }: { options: PollOption[]; footer: string; onVote?: (label: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 10, gap: 8 }}>
      {options.map((option) => {
        if (option.percent === undefined) {
          return (
            <Press
              key={option.label}
              onPress={() => onVote?.(option.label)}
              style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: t.corner.button, borderWidth: 1, borderColor: t.c.control, alignItems: 'center', justifyContent: 'center' }}
            >
              <Txt variant="subheadline" weight="600" tone="accent" align="center">{option.label}</Txt>
            </Press>
          );
        }
        const weight = option.lead ? '600' : '400';
        return (
          <View
            key={option.label}
            accessible
            accessibilityLabel={`${option.label}, ${option.percent} percent${option.mine ? ', your vote' : ''}`}
            style={{ minHeight: 40, borderRadius: t.corner.button, overflow: 'hidden', backgroundColor: t.c.tile, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 }}
          >
            <View
              style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${option.percent}%`, backgroundColor: t.c.accentSoft, borderRightWidth: 2, borderColor: option.lead ? t.c.accent : t.c.control }}
            />
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt variant="subheadline" weight={weight} style={{ flexShrink: 1 }}>{option.label}</Txt>
              {option.mine ? <CircleCheck size={16 * t.iconScale} strokeWidth={1.75} color={t.c.accent} /> : null}
            </View>
            <Txt variant="subheadline" weight={weight} tabular>{option.percent}%</Txt>
          </View>
        );
      })}
      <Txt variant="footnote" tone="textMuted">{footer}</Txt>
    </View>
  );
}
