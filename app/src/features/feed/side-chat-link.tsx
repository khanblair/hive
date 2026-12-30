// The group made from a post, one tap from it.
import { ChevronRight, MessagesSquare } from 'lucide-react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export function SideChatLink({ title, onPress }: { title: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={`Open the group ${title}`}
      onPress={onPress}
      style={{ marginTop: 10, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card }}
    >
      <MessagesSquare size={18 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
      <Txt variant="subheadline" weight="600" tone="accent" numberOfLines={1} style={{ flex: 1 }}>{title}</Txt>
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}
