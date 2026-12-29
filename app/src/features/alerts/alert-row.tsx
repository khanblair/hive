import { Heart, MessageCircle, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

const icons = { reply: MessageCircle, like: Heart, follow: UserPlus };

export type Alert = {
  kind: keyof typeof icons;
  face: Face;
  /** Who did it, in bold. */
  who: string;
  what: string;
  quote?: string;
  time: string;
  unread?: boolean;
};

export function AlertRow({ alert, onPress }: { alert: Alert; onPress?: () => void }) {
  const t = useTheme();
  const Icon = icons[alert.kind];
  return (
    <Press
      onPress={onPress}
      style={{
        flexDirection: 'row', gap: 12, paddingVertical: t.v(12), paddingHorizontal: 16,
        borderBottomWidth: 1, borderColor: t.c.line, backgroundColor: alert.unread ? t.c.accentSoft : 'transparent',
      }}
    >
      <View style={{ alignSelf: 'flex-start' }}>
        <Avatar {...alert.face} size={40} />
        <View style={{ position: 'absolute', right: -5, bottom: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={12} strokeWidth={2.2} color={t.c.accent} />
        </View>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="subheadline">
          <Txt variant="subheadline" weight="600">{alert.who}</Txt> {alert.what}
        </Txt>
        {alert.quote ? <Txt variant="subheadline" tone="textMuted" style={{ marginTop: 2 }}>{alert.quote}</Txt> : null}
      </View>
      <Txt variant="caption" tabular weight={alert.unread ? '600' : '400'} tone={alert.unread ? 'accent' : 'textMuted'}>{alert.time}</Txt>
      {alert.unread ? <View accessibilityLabel="Unread" style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.c.accent, marginTop: 4 }} /> : null}
    </Press>
  );
}
