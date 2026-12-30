import { router } from 'expo-router';
import { saveLook } from '../../../data/local-settings';
import { FontView } from '../../../features/settings/font-view';
import { useTheme } from '../../../theme/theme';

export default function Font() {
  const { font, titleFont } = useTheme();
  return (
    <FontView
      font={font}
      titleFont={titleFont}
      onFont={(next) => saveLook({ font: next })}
      onTitleFont={(next) => saveLook({ titleFont: next })}
      onBack={() => router.back()}
    />
  );
}
