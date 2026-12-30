// What opens over a chat: the long press menu, forwarding, and the three dots.
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { useChatActions, useChats } from '../../data/chats';
import { messageFor } from '../../data/messages';
import type { ChatDetail } from '../../data/social-cards';
import { member, type Who } from '../feed/to-post';
import { MessageMenu } from './message-menu';
import { ForwardSheet } from './pick-sheets';
import { toRow } from './to-chat';
import type { Held } from './use-foot';

export type Open = { kind: 'menu'; held: Held } | { kind: 'forward'; held: Held; chosen: string[] } | { kind: 'more' } | null;

type Props = {
  chat: ChatDetail;
  who: Who;
  meId: string;
  open: Open;
  setOpen: (open: Open) => void;
  onReply: (held: Held) => void;
  onNote: (note: string) => void;
  onInfo?: () => void;
};

function Menu({ chat, open, setOpen, onReply, onNote, held }: Props & { held: Held }) {
  const actions = useChatActions();
  const { message, shown } = held;
  const close = () => setOpen(null);
  const failed = (error: unknown) => onNote(messageFor(error));
  return (
    <MessageMenu
      message={shown}
      picked={message.reactions.find((r) => r.mine)?.emoji}
      onClose={close}
      onReact={(emoji) => {
        close();
        void actions.react(message.id, emoji).catch(failed);
      }}
      onReply={chat.can_write ? () => { onReply(held); close(); } : undefined}
      onForward={() => setOpen({ kind: 'forward', held, chosen: [] })}
      onCopy={() => {
        close();
        void Clipboard.setStringAsync(message.body).then(() => onNote('Text copied'));
      }}
      onRemove={() => {
        close();
        void actions.remove(message.id).catch(failed);
      }}
    />
  );
}

function Forward({ who, meId, setOpen, onNote, held, chosen }: Props & { held: Held; chosen: string[] }) {
  const actions = useChatActions();
  const chats = useChats();
  const picks = (chats.data ?? []).filter((c) => c.kind !== 'channel').map((c) => {
    const row = toRow(c, who, meId);
    return { id: c.id, name: row.name, faces: row.faces, isAgent: row.isAgent, sub: c.kind === 'group' ? `${c.members} members` : undefined };
  });
  return (
    <ForwardSheet
      from={member(who, held.message.author_id).name}
      body={held.message.body || 'A picture'}
      picks={picks}
      chosen={chosen}
      onPick={(id) => setOpen({ kind: 'forward', held, chosen: chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id] })}
      onSend={() => {
        setOpen(null);
        void actions.forward(held.message.id, chosen).then(() => onNote('Sent'), (error) => onNote(messageFor(error)));
      }}
      onClose={() => setOpen(null)}
    />
  );
}

const infoLabel = { dm: 'View profile', group: 'Group info', channel: 'Channel info' } as const;

function More({ chat, setOpen, onInfo }: Props) {
  const actions = useChatActions();
  const then = (work: () => void) => () => {
    setOpen(null);
    work();
  };
  const rows: SheetAction[] = [];
  if (onInfo) rows.push({ label: infoLabel[chat.kind], onPress: then(onInfo) });
  if (chat.role) {
    rows.push(
      { label: chat.muted ? 'Unmute' : 'Mute', onPress: then(() => void actions.pref(chat.id, { muted: !chat.muted })) },
      { label: chat.pinned ? 'Unpin' : 'Pin', onPress: then(() => void actions.pref(chat.id, { pinned: !chat.pinned })) },
      { label: 'Archive', onPress: then(() => void actions.pref(chat.id, { archived: true }).then(() => router.back())) },
    );
  }
  return <ActionSheet onClose={() => setOpen(null)} actions={rows} />;
}

export function ChatSheets(props: Props) {
  const { open } = props;
  if (open?.kind === 'menu') return <Menu {...props} held={open.held} />;
  if (open?.kind === 'forward') return <Forward {...props} held={open.held} chosen={open.chosen} />;
  return open ? <More {...props} /> : null;
}
