import { useFonts } from 'expo-font';
import { Check } from 'lucide-react-native';
import { Group } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { fonts, type FontName } from '../../theme/fonts';
import { useTheme } from '../../theme/theme';

export const fontLabels: Record<FontName, string> = {
  inter: 'Inter', dmSans: 'DM Sans', manrope: 'Manrope', nunito: 'Nunito', spaceGrotesk: 'Space Grotesk',
  bricolage: 'Bricolage Grotesque', lora: 'Lora', atkinson: 'Atkinson Hyperlegible',
  jetbrainsMono: 'JetBrains Mono', phone: 'Phone font',
};

// Each name is shown in its own font, so the list needs the plain weight of all of them.
const regular = Object.assign(
  {},
  ...Object.values(fonts).map((f) => ({ [f.names['400']]: f.sources[f.names['400']] })),
) as Record<string, number>;

type Props = { value: FontName; options: FontName[]; onChange: (value: FontName) => void };

export function FontPicker({ value, options, onChange }: Props) {
  const t = useTheme();
  const [loaded] = useFonts(regular);
  return (
    <Group>
      {options.map((name) => (
        <Press
          key={name}
          label={fontLabels[name]}
          accessibilityState={{ selected: name === value }}
          haptic
          onPress={() => onChange(name)}
          style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}
        >
          <Txt style={[{ flex: 1 }, loaded && name !== 'phone' ? { fontFamily: fonts[name].names['400'] } : null]}>{fontLabels[name]}</Txt>
          {name === value ? <Check size={20 * t.iconScale} strokeWidth={2.2} color={t.c.accent} /> : null}
        </Press>
      ))}
    </Group>
  );
}
