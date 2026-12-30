import { router } from 'expo-router';
import { saveLook } from '../../../data/local-settings';
import { SizeView } from '../../../features/settings/size-view';
import { useTheme } from '../../../theme/theme';

export default function Size() {
  return <SizeView settings={useTheme()} onChange={saveLook} onBack={() => router.back()} />;
}
