import { AtSign, BellOff, CalendarClock, MessageCircle, MessagesSquare, Newspaper } from 'lucide-react-native';
import { View } from 'react-native';
import { Group, Hint } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { SetupFrame } from './setup-frame';

const rows = [
  { icon: MessageCircle, title: 'Replies to you' },
  { icon: AtSign, title: 'Someone tags you' },
  { icon: MessagesSquare, title: 'New messages' },
  { icon: CalendarClock, title: 'A planned chat starts' },
  { icon: Newspaper, title: 'One daily "what you missed"' },
];

type Props = {
  blocked?: boolean;
  busy?: boolean;
  onAction: () => void;
  onSkip: () => void;
  onOpenSettings: () => void;
};

export function AlertsView({ blocked, busy, onAction, onSkip, onOpenSettings }: Props) {
  const t = useTheme();
  return (
    <SetupFrame
      step={3}
      title="Know when they answer"
      lead="Hive sends a notification for these, and nothing else."
      action={blocked ? 'Go to Home' : 'Turn on alerts'}
      busy={busy}
      onAction={onAction}
      onSkip={onSkip}
    >
      {blocked ? (
        <View
          accessibilityRole="alert"
          style={{
            flexDirection: 'row', gap: 12, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 4, marginBottom: t.v(16),
            backgroundColor: t.c.surface, borderBottomWidth: 1, borderColor: t.c.line,
          }}
        >
          <BellOff size={20 * t.iconScale} strokeWidth={1.75} color={t.c.warning} style={{ marginTop: 1 }} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt variant="subheadline" weight="600" tone="warning">Alerts are off</Txt>
            <Txt variant="subheadline" style={{ marginTop: 2 }}>
              Your phone blocks them. New replies still show in the Alerts tab.
            </Txt>
            <Press onPress={onOpenSettings} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}>
              <Txt variant="subheadline" weight="600" tone="accent">Open phone settings</Txt>
            </Press>
          </View>
        </View>
      ) : null}
      <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <Group>
          {rows.map(({ icon: Icon, title }) => (
            <View key={title} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 }}>
              <Icon size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
              <Txt style={{ flex: 1 }}>{title}</Txt>
            </View>
          ))}
        </Group>
        {blocked ? null : <Hint>Nothing arrives in quiet hours, 22:00 to 07:00.</Hint>}
      </View>
    </SetupFrame>
  );
}
