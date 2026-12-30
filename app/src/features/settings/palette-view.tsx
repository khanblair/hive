// Palette page: the sample post and message in the picked palette, then all ten palettes.
import { View } from 'react-native';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';
import type { PaletteName } from '../../theme/palettes';
import { AppearancePreview } from './appearance-preview';
import { PalettePicker } from './palette-picker';

type Props = { value: PaletteName; onChange: (value: PaletteName) => void; onBack: () => void };

export function PaletteView({ value, onChange, onBack }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Palette', back: 'Appearance', onBack }}>
      <View style={{ paddingTop: t.v(14), paddingHorizontal: 16 }}>
        <AppearancePreview />
        <View style={{ height: t.v(14) }} />
        <PalettePicker value={value} onChange={onChange} />
      </View>
    </Screen>
  );
}
