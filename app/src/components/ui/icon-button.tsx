import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../theme/theme';
import { Press } from './press';

type Props = { icon: LucideIcon; label: string; onPress?: () => void; size?: number; color?: string };

export function IconButton({ icon: Icon, label, onPress, size = 24, color }: Props) {
  const t = useTheme();
  return (
    <Press label={label} onPress={onPress} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: t.corner.button }}>
      <Icon size={size * t.iconScale} strokeWidth={1.75} color={color ?? t.c.accent} />
    </Press>
  );
}
