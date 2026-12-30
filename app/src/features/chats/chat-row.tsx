import { BellOff, CheckCheck, Pin } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Chat = {
  id: string;
  name: string;
  /** One face for a chat with one member, two for a group. */
  faces: Face[];
  isAgent?: boolean;
  online?: boolean;
  time: string;
  preview: string;
  unread?: number;
  typing?: boolean;
  pinned?: boolean;
  muted?: boolean;
  /** Your last message has been read. */
  read?: boolean;
};

function Picture({ chat }: { chat: Chat }) {
  const t = useTheme();
  const [first, second] = chat.faces;
  if (!second) return <Avatar {...first} size={52} online={chat.online} />;
  const side = 52 * t.textSize;
  return (
    <View style={{ width: side, height: side }}>
      <View style={{ position: 'absolute', left: 0, top: 0 }}>
        <Avatar {...first} size={34} />
      </View>
      <View style={{ position: 'absolute', right: 0, bottom: 0, borderRadius: 99, borderWidth: 2, borderColor: t.c.bg }}>
        <Avatar {...second} size={34} />
      </View>
    </View>
  );
}

export function ChatRow({ chat, onPress }: { chat: Chat; onPress?: () => void }) {
  const t = useTheme();
  const unread = !!chat.unread;
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: t.v(10), paddingHorizontal: 16 }}>
      <Picture chat={chat} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {/* The pad stops Android clipping the last dot of a cut name. */}
          <Txt variant="headline" numberOfLines={1} style={{ flexShrink: 1, paddingRight: 2 }}>{chat.name}</Txt>
          {chat.isAgent ? <AgentLabel /> : null}
          {chat.muted ? <BellOff size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} accessibilityLabel="Muted" /> : null}
          <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {chat.pinned ? <Pin size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} accessibilityLabel="Pinned" /> : null}
            <Txt variant="caption" tabular weight={unread ? '600' : '400'} tone={unread ? 'accent' : 'textMuted'}>{chat.time}</Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
          {chat.read ? <CheckCheck size={15 * t.iconScale} strokeWidth={2.2} color={t.c.accent} accessibilityLabel="Read" /> : null}
          <Txt
            variant="subheadline"
            numberOfLines={1}
            weight={unread || chat.typing ? '500' : '400'}
            tone={chat.typing ? 'accent' : unread ? 'text' : 'textMuted'}
            style={{ flex: 1 }}
          >
            {chat.typing ? 'typing' : chat.preview}
          </Txt>
          {unread ? (
            <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Txt variant="caption" weight="700" color={t.c.onAccent}>{chat.unread}</Txt>
            </View>
          ) : null}
        </View>
      </View>
    </Press>
  );
}
