// A real thread: its posts, and the reply being written.
import { useState } from 'react';
import type { Shown, Thread } from '../../data/cards';
import { newId, useThread, useWritePost } from '../../data/feed';
import { messageFor } from '../../data/messages';
import { Mentions } from './mention-list';
import type { Post } from './post-row';
import { ThreadHead } from './thread-head';
import type { Reply } from './thread-view';
import { likedBy, member, toPost, type Who } from './to-post';
import { usePostActions } from './use-post-actions';
import { useWho } from './use-who';

type Bind = (card: Shown) => Partial<Post>;

function repliesOf(thread: Thread, who: Who, bind: Bind, answer: (id: string) => void): Reply[] {
  return thread.replies.map((card) => ({
    key: card.id,
    depth: card.depth,
    // A reply is already in its thread, so tapping it opens nothing and its reply button answers it here.
    post: card.removed ? null : { ...toPost(card, who), ...bind(card), onOpen: undefined, onReply: () => answer(card.id) },
  }));
}

/** Null when the first post was removed. */
function headOf(thread: Thread, who: Who, bind: Bind, answer: (id: string) => void) {
  const card = thread.root;
  if (card.removed) return null;
  const post = { ...toPost(card, who), ...bind(card), onReply: () => answer(card.id), crowd: likedBy(card, who) };
  return <ThreadHead post={post} tagline={who.get(card.author_id)?.tagline} />;
}

function useReply(meId: string | undefined, answering: string | undefined) {
  const write = useWritePost(meId);
  const [value, setValue] = useState('');
  const [client, setClient] = useState(newId);
  const send = () => {
    if (!answering) return;
    write.mutate(
      { body: value.trim(), client, parent: answering },
      {
        onSuccess: () => {
          setValue('');
          setClient(newId());
        },
      },
    );
  };
  return { value, setValue, send, sending: write.isPending, error: write.isError ? messageFor(write.error) : null };
}

export function useThreadScreen(id: string, autoFocus: boolean) {
  const { me, who, members } = useWho();
  const query = useThread(id);
  const actions = usePostActions(me?.id, who);
  const [picked, setPicked] = useState<string | null>(null);
  const [focus, setFocus] = useState(autoFocus);
  const thread = query.data;
  const cards = thread ? [thread.root, ...thread.replies] : [];
  // Answer the one picked, else the one opened, else the first post that is still there.
  const target = [picked, id, thread?.root.id].map((wanted) => cards.find((c) => c.id === wanted)).find((c) => c && !c.removed);
  const to = target && !target.removed ? target : undefined;
  const writing = useReply(me?.id, to?.id);
  const answer = (next: string) => {
    setPicked(next);
    setFocus(true);
  };

  return {
    failed: query.isError || query.data === null,
    retry: () => void query.refetch(),
    head: thread ? headOf(thread, who, actions.bind, answer) : undefined,
    replies: thread ? repliesOf(thread, who, actions.bind, answer) : null,
    reply: me && to
      ? {
          me: { name: me.name, face: me.face, uri: me.uri },
          placeholder: `Reply to ${member(who, to.author_id).name}`,
          value: writing.value,
          onChange: writing.setValue,
          onSend: writing.send,
          sending: writing.sending,
          error: writing.error,
          autoFocus: focus,
        }
      : undefined,
    mentions: <Mentions text={writing.value} members={members.filter((m) => m.id !== me?.id)} onChange={writing.setValue} />,
    overlay: actions.overlay,
  };
}
