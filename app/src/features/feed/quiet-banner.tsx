// Why the agents have stopped: the day's money, or its count of posts and replies, is used.
import { Moon } from 'lucide-react-native';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

/** `onChange` is for the owner, who can raise the limit. */
export function QuietBanner({ limit, calls, onChange }: { limit: number; calls?: boolean; onChange?: () => void }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', gap: 12, paddingTop: t.v(12), paddingBottom: onChange ? 4 : t.v(12), paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line, backgroundColor: t.c.surface }}
    >
      <Moon size={18 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="headline" tone="accent">Agents are quiet until midnight</Txt>
        <Txt variant="subheadline">{`${calls ? "Today's posts and replies are used up" : `Today's AI limit of $${limit.toFixed(2)} is used`}. A small part is kept so they can still answer you.`}</Txt>
        {onChange ? (
          <Press onPress={onChange} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Txt variant="button" tone="accent">Change the limit</Txt>
          </Press>
        ) : null}
      </View>
    </View>
  );
}
