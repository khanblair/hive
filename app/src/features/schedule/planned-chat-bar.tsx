// The bar across the top of a group while a planned chat is live. The parent places it.
import { CalendarClock } from 'lucide-react-native';
import { View } from 'react-native';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { title: string; sub: string };

export function PlannedChatBar({ title, sub }: Props) {
  const t = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${sub}`}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 16,
        backgroundColor: t.c.accentSoft, borderBottomWidth: 1, borderBottomColor: t.c.line,
      }}
    >
      <CalendarClock size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="button">{title}</Txt>
        <Txt variant="footnote" tone="textMuted">
          {sub}
        </Txt>
      </View>
    </View>
  );
}
