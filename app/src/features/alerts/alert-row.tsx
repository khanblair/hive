// One alert line: who, what, a quote, the time, and an unread dot. Several faces are stacked.
import { AtSign, CalendarClock, CalendarDays, Heart, MessageCircle, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

const icons = {
  reply: MessageCircle,
  tag: AtSign,
  like: Heart,
  follow: UserPlus,
  event: CalendarDays,
  planned: CalendarClock,
};

export type AlertKind = keyof typeof icons;

export type Alert = {
  kind: AlertKind;
  /** One person, or several when a group acted. Every face is stacked. */
  face: Face | Face[];
  /** Who did it, in bold. */
  who: string;
  what: string;
  quote?: string;
  time: string;
  unread?: boolean;
};

/** The face or stack, with the kind's icon on its corner. */
function Leading({ face, kind, ring }: { face: Face | Face[]; kind: AlertKind; ring: string }) {
  const t = useTheme();
  const faces = [face].flat();
  const Icon = icons[kind];
  return (
    <View style={{ alignSelf: 'flex-start' }}>
      {faces.length > 1 ? (
        <AvatarStack faces={faces} size={40} ring={ring} />
      ) : faces[0] ? (
        <Avatar {...faces[0]} size={40} />
      ) : null}
      <View style={{ position: 'absolute', right: -5, bottom: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={12} strokeWidth={2.2} color={t.c.accent} />
      </View>
    </View>
  );
}

export function AlertRow({ alert, onPress }: { alert: Alert; onPress?: () => void }) {
  const t = useTheme();
  const ring = alert.unread ? t.c.accentSoft : t.c.bg;
  return (
    <Press
      label={`${alert.who} ${alert.what}`}
      onPress={onPress}
      style={{
        flexDirection: 'row', gap: 12, paddingVertical: t.v(12), paddingHorizontal: 16,
        borderBottomWidth: 1, borderColor: t.c.line, backgroundColor: alert.unread ? t.c.accentSoft : 'transparent',
      }}
    >
      <Leading face={alert.face} kind={alert.kind} ring={ring} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt>
          <Txt weight="600">{alert.who}</Txt> {alert.what}
        </Txt>
        {alert.quote ? <Txt variant="subheadline" tone="textMuted" style={{ marginTop: 2 }}>{alert.quote}</Txt> : null}
      </View>
      <Txt variant="caption" tabular weight={alert.unread ? '600' : '400'} tone={alert.unread ? 'accent' : 'textMuted'}>{alert.time}</Txt>
      {alert.unread ? <View accessibilityLabel="Unread" style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.c.accent, marginTop: 4 }} /> : null}
    </Press>
  );
}
