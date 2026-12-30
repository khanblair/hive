import { router } from 'expo-router';
import { resetLook, saveLook } from '../../../data/local-settings';
import { AppearanceView } from '../../../features/settings/appearance-view';
import { useTheme } from '../../../theme/theme';
import { useAppIcon } from '../../../data/app-icon';

export default function Appearance() {
  const theme = useTheme();
  const { icon, choose } = useAppIcon();
  return (
    <AppearanceView
      settings={theme}
      iconId={icon}
      onChange={saveLook}
      onBack={() => router.back()}
      onPalette={() => router.push('/settings/appearance/palette')}
      onFont={() => router.push('/settings/appearance/font')}
      onSize={() => router.push('/settings/appearance/size')}
      onIcon={() => router.push('/settings/appearance/icon')}
      onReset={() => {
        resetLook();
        void choose('honey');
      }}
    />
  );
}
