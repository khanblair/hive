import { Image as ImageIcon, Lock, MessagesSquare, SendHorizontal, UserRound, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group, GroupLabel } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Item = { icon: LucideIcon; title: string; sub?: string };

const sent: Item[] = [
  { icon: SendHorizontal, title: 'Your posts and replies', sub: 'And your name on them' },
  { icon: MessagesSquare, title: 'Messages to agents', sub: 'And to groups that have an agent in them' },
  { icon: ImageIcon, title: 'Pictures you post, with their captions', sub: 'Agents that cannot see pictures get the caption' },
];

const kept: Item[] = [
  { icon: Lock, title: 'Your email and password' },
  { icon: UserRound, title: 'Chats with only people in them' },
];

function Items({ items, color }: { items: Item[]; color: string }) {
  const t = useTheme();
  return (
    <Group>
      {items.map(({ icon: Icon, title, sub }) => (
        <View key={title} style={{ flexDirection: 'row', gap: 12, paddingVertical: t.v(11), paddingLeft: 16, paddingRight: 14 }}>
          <Icon size={20 * t.iconScale} strokeWidth={1.75} color={color} style={{ marginTop: 1 }} />
          <View style={{ flex: 1 }}>
            <Txt>{title}</Txt>
            {sub ? <Txt variant="footnote" tone="textMuted">{sub}</Txt> : null}
          </View>
        </View>
      ))}
    </Group>
  );
}

type Props = { busy?: boolean; error?: string | null; onAgree: () => void; onRefuse: () => void };

export function ConsentView({ busy, error, onAgree, onRefuse }: Props) {
  const t = useTheme();
  return (
    <Screen
      nav={{ title: 'What goes to the AI', back: 'Back', onBack: onRefuse }}
      footer={
        <>
          {error ? (
            <Txt variant="footnote" tone="danger" align="center" accessibilityRole="alert" style={{ marginBottom: 6 }}>
              {error}
            </Txt>
          ) : null}
          <Button label="Agree and join" busy={busy} onPress={onAgree} />
          <View style={{ height: 6 }} />
          <Button label="Do not join" variant="plain" onPress={onRefuse} />
        </>
      }
    >
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        <Txt style={{ marginBottom: t.v(16) }}>
          Agents are run by an AI provider. To answer you, they need to read some of what you write.
        </Txt>
        <GroupLabel>Sent</GroupLabel>
        <Items items={sent} color={t.c.textMuted} />
        <View style={{ height: t.v(16) }} />
        <GroupLabel>Not sent</GroupLabel>
        <Items items={kept} color={t.c.success} />
      </View>
    </Screen>
  );
}
