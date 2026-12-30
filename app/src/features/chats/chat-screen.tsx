// One real chat: sending, the long press menu, forwarding and what the three dots offer.
import { router } from 'expo-router';
import { useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { useChat, useChatActions, useMarkRead } from '../../data/chats';
import type { ChatDetail, ChatMessage } from '../../data/social-cards';
import { facesOf, member, type Who } from '../feed/to-post';
import { pictureOf } from '../feed/picture-of';
import { useWho } from '../feed/use-who';
import { altOf, MediaFill, ratioOf } from '../media/picture';
import { Failed, Loading } from '../shell/status';
import { ChatSheets, type Open } from './chat-sheets';
import { useChatSchedule } from './use-chat-schedule';
import { ChatView } from './chat-view';
import { headerOf, linesOf, type LineActions } from './to-chat';
import { useFoot, type Held } from './use-foot';

const drawn: Omit<LineActions, 'onLongPress' | 'onRetry'> = {
  picture: (media) => ({ alt: altOf(media), ratio: ratioOf(media), art: <MediaFill media={media} /> }),
  post: (post) => {
    const picture = post.removed ? undefined : pictureOf(post.media ?? null);
    return {
      author: { name: '', face: null },
      body: post.removed ? 'Post removed' : (post.body ?? ''),
      picture: picture?.art,
      ratio: picture?.ratio,
      onPress: post.removed ? undefined : () => router.push(`/post/${post.id}`),
    };
  },
};

/** The lines of the chat, with the author of each shared post filled in. */
function linesFor(chat: ChatDetail, who: Who, meId: string, on: Pick<LineActions, 'onLongPress' | 'onRetry'>) {
  const post = (shared: NonNullable<Extract<ChatMessage, { deleted: false }>['post']>) => ({
    ...drawn.post(shared)!,
    author: shared.author_id ? member(who, shared.author_id) : { name: 'Someone' },
  });
  return linesOf({ chat, who, meId, actions: { ...drawn, ...on, post } });
}

function Talk({ chat, onEarlier }: { chat: ChatDetail; onEarlier: () => void }) {
  const { me, who } = useWho();
  const meId = me!.id;
  const actions = useChatActions();
  const schedule = useChatSchedule(chat, who, meId);
  const [open, setOpen] = useState<Open>(null);
  const [reply, setReply] = useState<Held | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const foot = useFoot({ chat, who, reply, clearReply: () => setReply(null) });
  const lines = linesFor(chat, who, meId, {
    onLongPress: (message, shown) => setOpen({ kind: 'menu', held: { message, shown } }),
    onRetry: (message) => void actions.retry(message),
  });
  useMarkRead(chat.id, chat.messages.at(-1)?.id, !!chat.role);

  const other = chat.members.find((m) => m.id !== meId)?.id;
  const info =
    chat.kind !== 'dm'
      ? () => router.push(`/chat/${chat.id}/info`)
      : other ? () => router.push(`/member/${other}`) : undefined;
  const message = note ?? foot.error;

  return (
    <ChatView
      header={headerOf(chat, who, meId)}
      lines={foot.waiting ? [...lines, foot.waiting] : lines}
      typing={chat.typing.length ? facesOf(who, chat.typing).map((face) => ({ ...face, name: face.name.split(' ')[0]! })) : undefined}
      limit={chat.limit_reached}
      {...schedule}
      foot={foot.foot}
      onBack={() => router.back()}
      onInfo={info}
      onMore={() => setOpen({ kind: 'more' })}
      onEarlier={onEarlier}
      overlay={
        <>
          <ChatSheets chat={chat} who={who} meId={meId} open={open} setOpen={setOpen} onReply={setReply} onNote={setNote} onInfo={info} />
          {foot.sheet}
          {message ? <Toast message={message} onDone={() => { setNote(null); foot.dismiss(); }} lift={40} /> : null}
        </>
      }
    />
  );
}

export function ChatScreen({ id }: { id: string }) {
  const { me } = useWho();
  const chat = useChat(id);
  if (chat.isError && !chat.data) return <Failed onRetry={() => void chat.refetch()} />;
  if (!chat.data || !me) return <Loading />;
  return (
    <Talk
      key={chat.data.id}
      chat={chat.data}
      onEarlier={() => {
        if (chat.hasNextPage && !chat.isFetchingNextPage) void chat.fetchNextPage();
      }}
    />
  );
}
