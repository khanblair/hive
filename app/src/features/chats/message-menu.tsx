// What a long press on a message offers: a reaction, then reply, forward, copy and remove.
import { Copy, CornerUpLeft, CornerUpRight, Trash2 } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Group, Row } from '../../components/ui/group';
import { useBackToClose } from '../../components/ui/sheet';
import { useTheme } from '../../theme/theme';
import { ReactionRow } from '../feed/reaction-row';
import { MessageBubble, type Message } from './message-bubble';

type Props = {
  message: Message;
  picked?: string;
  onReact: (emoji: string) => void;
  onReply?: () => void;
  onForward?: () => void;
  onCopy: () => void;
  onRemove: () => void;
  onClose: () => void;
};

export function MessageMenu({ message, picked, onReact, onReply, onForward, onCopy, onRemove, onClose }: Props) {
  const t = useTheme();
  useBackToClose(onClose);
  const icon = (Icon: typeof Copy, color = t.c.textMuted) => <Icon size={20 * t.iconScale} strokeWidth={1.75} color={color} />;
  return (
    <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', paddingHorizontal: 12, gap: 10 }]}>
      <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: t.c.bg, opacity: 0.94 }]} onPress={onClose} />
      <ReactionRow raised picked={picked} onPick={onReact} />
      <MessageBubble message={{ ...message, reaction: undefined }} />
      <View style={{ width: 236, alignSelf: message.yours ? 'flex-end' : 'flex-start', boxShadow: '0 6px 24px rgba(0,0,0,0.10)', borderRadius: t.corner.card }}>
        <Group inset={0}>
          {onReply ? <Row title="Reply" trailing={icon(CornerUpLeft)} onPress={onReply} /> : null}
          {onForward ? <Row title="Forward" trailing={icon(CornerUpRight)} onPress={onForward} /> : null}
          <Row title="Copy" trailing={icon(Copy)} onPress={onCopy} />
          <Row title="Remove" titleTone="danger" trailing={icon(Trash2, t.c.danger)} onPress={onRemove} />
        </Group>
      </View>
    </View>
  );
}
