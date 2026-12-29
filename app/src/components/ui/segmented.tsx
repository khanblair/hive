import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

type Props = { options: readonly string[]; value: string; onChange?: (value: string) => void };

export function Segmented({ options, value, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 2, paddingHorizontal: 3, height: 48 }}>
      <View
        style={{
          position: 'absolute', left: 0, right: 0, top: 4, height: 40, borderRadius: 11,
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
            <View
              style={{
                height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10,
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
