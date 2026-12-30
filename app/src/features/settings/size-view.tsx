// Size and corners page: text size, spacing, button size and corner shape, with the sample post above.
import { View } from 'react-native';
import { Group } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { buttonSizes, spacings, textSizes, type CornerName } from '../../theme/scale';
import { useTheme, type Settings } from '../../theme/theme';
import { AppearancePreview } from './appearance-preview';
import { SizeSetting } from './size-setting';

// Each setting's words and its values, in the same order.
const textValues: number[] = [...textSizes];
const textWords = ['XS', 'S', 'Default', 'L', 'XL'];
const spacingValues: number[] = [...spacings];
const spacingWords = ['Tightest', 'Tight', 'Default', 'Roomy'];
const buttonValues: number[] = [...buttonSizes];
const buttonWords = ['S', 'Default', 'L', 'XL'];
const cornerValues: CornerName[] = ['sharp', 'rounded', 'round'];
const cornerWords = ['Sharp', 'Rounded', 'Extra round'];

/** The word for a value. */
function wordFor<V>(values: V[], words: string[], value: V): string {
  return words[values.indexOf(value)] ?? words[0];
}

/** The value for a word. */
function valueFor<V>(values: V[], words: string[], word: string, fallback: V): V {
  return values[words.indexOf(word)] ?? fallback;
}

type Props = { settings: Settings; onChange: (patch: Partial<Settings>) => void; onBack: () => void };

export function SizeView({ settings, onChange, onBack }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Size and corners', back: '', onBack }}>
      <View style={{ paddingTop: t.v(14), paddingHorizontal: 16 }}>
        <AppearancePreview />
        <View style={{ height: t.v(14) }} />
        <Group>
          <SizeSetting
            label="Text size"
            options={textWords}
            value={wordFor(textValues, textWords, settings.textSize)}
            onChange={(word) => onChange({ textSize: valueFor(textValues, textWords, word, 1) })}
          />
          <SizeSetting
            label="Spacing"
            options={spacingWords}
            value={wordFor(spacingValues, spacingWords, settings.spacing)}
            onChange={(word) => onChange({ spacing: valueFor(spacingValues, spacingWords, word, 1) })}
          />
          <SizeSetting
            label="Button size"
            options={buttonWords}
            value={wordFor(buttonValues, buttonWords, settings.buttonSize)}
            onChange={(word) => onChange({ buttonSize: valueFor(buttonValues, buttonWords, word, 48) })}
          />
          <SizeSetting
            label="Corners"
            options={cornerWords}
            value={wordFor(cornerValues, cornerWords, settings.corners)}
            onChange={(word) => onChange({ corners: valueFor(cornerValues, cornerWords, word, 'rounded') })}
          />
        </Group>
      </View>
    </Screen>
  );
}
