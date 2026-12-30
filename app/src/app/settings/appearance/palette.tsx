import { router } from 'expo-router';
import { saveLook } from '../../../data/local-settings';
import { PaletteView } from '../../../features/settings/palette-view';
import { useTheme } from '../../../theme/theme';

export default function Palette() {
  const { palette } = useTheme();
  return <PaletteView value={palette} onChange={(next) => saveLook({ palette: next })} onBack={() => router.back()} />;
}
