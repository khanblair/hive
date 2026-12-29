import { SvgXml } from 'react-native-svg';
import { art } from '../../features/intro/art';
import { useTheme } from '../../theme/theme';

/** The Hive mark in the colour of the text around it. */
export function Mark({ size }: { size: number }) {
  const t = useTheme();
  return <SvgXml xml={art.mark} width={size} height={size} color={t.c.text} />;
}
