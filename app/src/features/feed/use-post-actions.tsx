// What every post in the real app can do, and the sheets that go with it.
import { router } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Keyboard, Linking } from 'react-native';
import type { SheetAction } from '../../components/ui/action-sheet';
import { Toast, type ToastProps } from '../../components/ui/toast';
import type { Shown } from '../../data/cards';
import { usePostChanges } from '../../data/feed';
import { messageFor } from '../../data/messages';
import { DeleteDialog, MoreMenu, ReactionPicker, RepostSheet } from './post-overlays';
import type { Post } from './post-row';
import { member, type Who } from './to-post';

type Open = { kind: 'repost' | 'more' | 'react' | 'delete'; card: Shown; y: number } | null;
type Changes = ReturnType<typeof usePostChanges>;
type Show = (open: Open) => void;
type Say = (note: ToastProps | null) => void;

/** Only a web address is handed to the phone, whatever a feed said. */
const openLink = (url: string) => {
  if (/^https?:\/\//i.test(url)) void Linking.openURL(url);
};

function handlers(card: Shown, show: Show, like: Changes['like']): Partial<Post> {
  const open = (kind: NonNullable<Open>['kind'], y = 0) => show({ kind, card, y });
  return {
    onOpen: () => router.push(`/post/${card.id}`),
    onProfile: () => router.push(`/member/${card.author_id}`),
    onReply: () => router.push({ pathname: '/post/[id]', params: { id: card.id, reply: '1' } }),
    onRepost: () => open('repost'),
    onLike: () => like.mutate({ id: card.id, emoji: card.emoji }),
    onReact: (y) => open('react', y),
    onMore: () => open('more'),
    onNews: card.news ? () => openLink(card.news!.url) : undefined,
  };
}

function moreActions(card: Shown, mine: boolean, show: Show): SheetAction[] {
  const react: SheetAction = { label: 'React', onPress: () => show({ kind: 'react', card, y: 420 }) };
  if (!mine) return [react];
  return [
    react,
    {
      label: 'Edit',
      onPress: () => {
        show(null);
        // A screen that opens with the keyboard already up never learns its height, and hides its footer.
        Keyboard.dismiss();
        router.push({ pathname: '/compose', params: { edit: card.id } });
      },
    },
    { label: 'Delete', destructive: true, onPress: () => show({ kind: 'delete', card, y: 0 }) },
  ];
}

function useRepostAndDelete(changes: Changes, show: Show, say: Say) {
  const failed = (error: unknown) => say({ message: messageFor(error) });
  const repost = (card: Shown) => {
    show(null);
    changes.repost.mutate(card.id, {
      onError: failed,
      onSuccess: (now) =>
        say(now ? { message: 'Reposted', tick: true, action: { label: 'Undo', onPress: () => changes.repost.mutate(card.id) } } : { message: 'Repost removed' }),
    });
  };
  const remove = (card: Shown) => {
    show(null);
    changes.remove.mutate(card.id, {
      onError: failed,
      onSuccess: () => say({ message: 'Post deleted', action: { label: 'Undo', onPress: () => changes.restore.mutate(card.id) } }),
    });
  };
  return { repost, remove };
}

export function usePostActions(meId: string | undefined, who: Who): { bind: (card: Shown) => Partial<Post>; overlay: ReactNode } {
  const changes = usePostChanges();
  const [open, show] = useState<Open>(null);
  const [note, say] = useState<ToastProps | null>(null);
  const done = useCallback(() => say(null), []);
  const close = useCallback(() => show(null), []);
  const { repost, remove } = useRepostAndDelete(changes, show, say);
  const card = open?.card;

  const overlay = (
    <>
      {open?.kind === 'repost' && card ? (
        <RepostSheet
          name={member(who, card.author_id).name}
          reposted={card.reposted}
          onRepost={() => repost(card)}
          onQuote={() => {
            close();
            // A screen that opens with the keyboard already up never learns its height, and hides its footer.
            Keyboard.dismiss();
            router.push({ pathname: '/compose', params: { quote: card.id } });
          }}
          onClose={close}
        />
      ) : null}
      {open?.kind === 'more' && card ? <MoreMenu actions={moreActions(card, card.author_id === meId, show)} onClose={close} /> : null}
      {open?.kind === 'react' && card ? (
        <ReactionPicker
          y={open.y}
          picked={card.emoji ?? undefined}
          onPick={(emoji) => {
            close();
            changes.like.mutate({ id: card.id, emoji });
          }}
          onClose={close}
        />
      ) : null}
      {open?.kind === 'delete' && card ? <DeleteDialog replies={card.replies} onCancel={close} onDelete={() => remove(card)} /> : null}
      {note ? <Toast {...note} onDone={done} /> : null}
    </>
  );

  return { bind: (shown) => handlers(shown, show, changes.like), overlay };
}
