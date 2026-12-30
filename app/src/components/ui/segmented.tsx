import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

type Props = { options: readonly string[]; value: string; onChange?: (value: string) => void };

export function Segmented({ options, value, onChange }: Props) {
  const t = useTheme();
  // The control grows with larger text and gives up padding so the words still fit.
  const grow = Math.max(1, t.textSize);
  return (
    <View style={{ flexDirection: 'row', gap: 2, paddingHorizontal: 3, height: 48 }}>
      <View
        style={{
          position: 'absolute', left: 0, right: 0, top: 24 - 20 * grow, height: 40 * grow, borderRadius: 11,
          backgroundColor: t.highContrast ? t.c.tile : t.c.line,
          borderWidth: t.highContrast ? 1 : 0, borderColor: t.c.control,
        }}
      />
      {options.map((option) => {
        const on = option === value;
        return (
          <Press
            key={option}
            label={option}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            haptic
            onPress={() => onChange?.(option)}
            style={{ flexGrow: 1, flexShrink: 1, flexBasis: 'auto', height: 48, justifyContent: 'center' }}
          >
            {/* Android loses the round corners when the colour changes in place, so it is drawn anew. */}
            <View
              key={on ? 'on' : 'off'}
              style={{
                height: 34 * grow, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: t.textSize > 1.15 ? 5 : 10,
                backgroundColor: on ? t.c.surface : 'transparent',
                boxShadow: on ? `0 0 0 1px ${t.c.line}` : undefined,
              }}
            >
              <Txt variant="footnote" weight={on ? '600' : '500'} numberOfLines={1}>
                {option}
              </Txt>
            </View>
          </Press>
        );
      })}
    </View>
  );
}
