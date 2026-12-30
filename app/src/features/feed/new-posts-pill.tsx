import { ArrowUp } from 'lucide-react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export function NewPostsPill({ faces, count, onPress }: { faces: Face[]; count: number; onPress?: () => void }) {
  const t = useTheme();
  const label = `${count} new ${count === 1 ? 'post' : 'posts'}`;
  return (
    <Press
      label={label}
      onPress={onPress}
      style={{ alignSelf: 'flex-start', height: 48, borderRadius: 24, paddingLeft: 10, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.c.accent }}
    >
      <AvatarStack faces={faces} ring={t.c.accent} />
      <Txt variant="subheadline" weight="600" tone="onAccent">{label}</Txt>
      <ArrowUp size={16 * t.iconScale} strokeWidth={1.75} color={t.c.onAccent} />
    </Press>
  );
}
