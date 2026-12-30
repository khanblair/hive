import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { Group } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { palettes, type PaletteName } from '../../theme/palettes';
import { useTheme } from '../../theme/theme';

export const paletteLabels: Record<PaletteName, string> = {
  honey: 'Honey', graphite: 'Graphite', forest: 'Forest', inkBlue: 'Ink blue', berry: 'Berry',
  teal: 'Teal', plum: 'Plum', espresso: 'Espresso', olive: 'Olive', mono: 'Mono',
};

type Props = { value: PaletteName; options?: PaletteName[]; onChange: (value: PaletteName) => void };

export function PalettePicker({ value, options = Object.keys(palettes) as PaletteName[], onChange }: Props) {
  const t = useTheme();
  return (
    <Group>
      {options.map((name) => {
        const colors = palettes[name][t.dark ? 'dark' : 'light'];
        const on = name === value;
        return (
          <Press
            key={name}
            label={paletteLabels[name]}
            accessibilityState={{ selected: on }}
            haptic
            onPress={() => onChange(name)}
            style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}
          >
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {[colors.bg, colors.accentSoft, colors.accent, colors.text].map((color, i) => (
                <View key={i} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color, borderWidth: 1, borderColor: colors.control }} />
              ))}
            </View>
            <Txt style={{ flex: 1 }}>{paletteLabels[name]}</Txt>
            {on ? <Check size={20 * t.iconScale} strokeWidth={2.2} color={t.c.accent} /> : <View style={{ width: 20 }} />}
          </Press>
        );
      })}
    </Group>
  );
}
