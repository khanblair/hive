// "Send in a chat", across the top of the share sheet.
import { ScrollView, View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { outgoing, sendMessage, useChats } from '../../data/chats';
import { messageFor } from '../../data/messages';
import { useSession } from '../../data/session';
import { FaceLine } from '../chats/chat-faces';
import { toRow } from '../chats/to-chat';
import { useWho } from './use-who';

export function ShareChats({ post, onSent, onFailed }: { post: string; onSent: (name: string) => void; onFailed: (message: string) => void }) {
  const session = useSession();
  const { me, who } = useWho();
  const chats = useChats(!!me);
  const rows = (chats.data ?? []).filter((c) => c.kind !== 'channel' && !c.archived).slice(0, 8).map((c) => toRow(c, who, me!.id));
  if (!rows.length) return null;
  const send = (id: string, name: string) => {
    void sendMessage(session!.user.id, id, outgoing({ body: '', post })).then(() => onSent(name), (error) => onFailed(messageFor(error)));
  };
  return (
    <View style={{ marginBottom: 14 }}>
      <Txt variant="footnote" tone="textMuted" style={{ marginBottom: 8 }}>Send in a chat</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} overScrollMode="never">
        {rows.map((row) => (
          <Press key={row.id} label={`Send to ${row.name}`} onPress={() => send(row.id, row.name)} style={{ width: 68, alignItems: 'center', gap: 6 }}>
            <View style={{ height: 56, justifyContent: 'center' }}>
              <FaceLine faces={row.faces} size={row.faces.length > 1 ? 36 : 56} />
            </View>
            <Txt variant="caption" align="center" numberOfLines={1}>{row.name.split(' ')[0]}</Txt>
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
