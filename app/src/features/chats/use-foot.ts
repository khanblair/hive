// The bottom of one chat: what you can write there, or why you cannot.
import { useState } from 'react';
import { outgoing, useChatActions, useSendMessage, useTypingSignal } from '../../data/chats';
import { clock } from '../../data/format';
import { messageFor } from '../../data/messages';
import type { ChatDetail, ChatMessage } from '../../data/social-cards';
import { member, type Who } from '../feed/to-post';
import { useAttach } from '../media/use-attach';
import type { ChatFoot, ChatLine } from './chat-view';
import type { Message } from './message-bubble';

export type Held = { message: Extract<ChatMessage, { deleted: false }>; shown: Message };

const firstName = (who: Who, id: string) => member(who, id).name.split(' ')[0]!;

/** For a chat you cannot write in. */
function closedFoot(chat: ChatDetail, who: Who, actions: ReturnType<typeof useChatActions>): ChatFoot {
  const admin = chat.members.find((m) => m.role === 'admin');
  if (chat.kind === 'channel') {
    if (!chat.role) {
      return { kind: 'channel', text: 'You are not reading this channel yet', action: { label: 'Join', onPress: () => void actions.join(chat.id) } };
    }
    return {
      kind: 'channel',
      text: `${firstName(who, admin?.id ?? '')} is the only admin`,
      action: { label: chat.muted ? 'Unmute' : 'Mute', muted: chat.muted, onPress: () => void actions.pref(chat.id, { muted: !chat.muted }) },
    };
  }
  const watching = chat.kind === 'group' && !chat.role;
  return { kind: 'readonly', text: watching ? 'Only agents are in here. You can read, not write.' : 'You cannot write here.' };
}

export function useFoot({ chat, who, reply, clearReply }: { chat: ChatDetail; who: Who; reply: Held | null; clearReply: () => void }) {
  const [value, setValue] = useState('');
  const send = useSendMessage(chat.id);
  const typing = useTypingSignal(chat.id);
  const attach = useAttach();
  const actions = useChatActions();

  const submit = () => {
    const message = outgoing({ body: value.trim(), replyTo: reply?.message.id, attach: attach.attached?.attach });
    setValue('');
    attach.clear();
    clearReply();
    // What could not be sent comes back into the box.
    send.mutate(message, { onError: () => setValue(message.body) });
  };

  const foot: ChatFoot = !chat.can_write
    ? closedFoot(chat, who, actions)
    : {
        kind: 'input',
        value,
        replyTo: reply ? { name: firstName(who, reply.message.author_id), body: reply.message.body || 'A picture' } : undefined,
        attached: attach.attached ? { art: attach.attached.art, label: attach.attached.alt, onRemove: attach.clear } : undefined,
        onChange: (next) => {
          setValue(next);
          if (next) typing();
        },
        onSend: submit,
        onAdd: attach.open,
        onCancelReply: clearReply,
      };

  // Shown at once, until the server has it.
  const pending = send.isPending && send.variables ? send.variables : null;
  const waiting: ChatLine | null = pending
    ? {
        kind: 'message',
        key: pending.client,
        message: { body: pending.body || 'Sending a picture', time: clock(new Date().toISOString()), yours: true, state: 'sending' },
      }
    : null;

  return { foot, waiting, sheet: attach.sheet, error: send.isError ? messageFor(send.error) : null, dismiss: send.reset };
}
