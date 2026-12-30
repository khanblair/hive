// Font page: the app font, then the title font.
import { View } from 'react-native';
import { GroupLabel, Group } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { useTheme, type Settings } from '../../theme/theme';
import type { FontName } from '../../theme/fonts';
import { FontPicker } from './font-picker';
import { SizeSetting } from './size-setting';

// Order as on the design board.
const fontOrder: FontName[] = ['inter', 'phone', 'dmSans', 'manrope', 'nunito', 'spaceGrotesk', 'bricolage', 'lora', 'atkinson', 'jetbrainsMono'];
const titleChoices = [
  { label: 'Same as app', value: 'same' },
  { label: 'Bricolage', value: 'bricolage' },
] as const;

type Props = {
  font: FontName;
  titleFont: Settings['titleFont'];
  onFont: (font: FontName) => void;
  onTitleFont: (titleFont: Settings['titleFont']) => void;
  onBack: () => void;
};

export function FontView({ font, titleFont, onFont, onTitleFont, onBack }: Props) {
  const t = useTheme();
  const titleLabel = titleChoices.find((c) => c.value === titleFont)?.label ?? titleChoices[0].label;
  return (
    <Screen tab="Me" nav={{ title: 'Font', back: 'Appearance', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <GroupLabel>App font</GroupLabel>
        <FontPicker value={font} options={fontOrder} onChange={onFont} />
        <View style={{ height: t.v(14) }} />
        <Group>
          <SizeSetting
            label="Title font"
            options={titleChoices.map((c) => c.label)}
            value={titleLabel}
            onChange={(label) => onTitleFont(titleChoices.find((c) => c.label === label)?.value ?? 'same')}
          />
        </Group>
      </View>
    </Screen>
  );
}
