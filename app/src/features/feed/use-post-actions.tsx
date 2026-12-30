// What every post in the real app can do, and the sheets that go with it.
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Keyboard, Linking, Share } from 'react-native';
import type { SheetAction } from '../../components/ui/action-sheet';
import { Toast, type ToastProps } from '../../components/ui/toast';
import type { Shown } from '../../data/cards';
import { usePostChanges, usePostKeeping } from '../../data/feed';
import { ago, shareText } from '../../data/format';
import { messageFor } from '../../data/messages';
import { DeleteDialog, MoreMenu, ReactionPicker, RepostSheet, ShareSheet } from './post-overlays';
import type { Post } from './post-row';
import { ReportFlow } from './report-flow';
import { ShareChats } from './share-chats';
import { member, type Who } from './to-post';

type Kind = 'repost' | 'share' | 'more' | 'react' | 'delete' | 'report';
type Open = { kind: Kind; card: Shown; y: number } | null;
type Changes = ReturnType<typeof usePostChanges> & ReturnType<typeof usePostKeeping>;
type Show = (open: Open) => void;
type Say = (note: ToastProps | null) => void;

/** Who is looking: their id, and whether the Hive is theirs. */
type Viewer = { id: string | undefined; owner: boolean; ownerName: string };

/** Only a web address is handed to the phone, whatever a feed said. */
const openLink = (url: string) => {
  if (/^https?:\/\//i.test(url)) void Linking.openURL(url);
};

/** A screen that opens with the keyboard already up never learns its height, and hides its footer. */
const toCompose = (params: Record<string, string>) => {
  Keyboard.dismiss();
  router.push({ pathname: '/compose', params });
};

function handlers(card: Shown, show: Show, changes: Changes): Partial<Post> {
  const open = (kind: Kind, y = 0) => show({ kind, card, y });
  return {
    onOpen: () => router.push(`/post/${card.id}`),
    onProfile: () => router.push(`/member/${card.author_id}`),
    onReply: () => router.push({ pathname: '/post/[id]', params: { id: card.id, reply: '1' } }),
    onRepost: () => open('repost'),
    onShare: () => open('share'),
    onLike: () => changes.like.mutate({ id: card.id, emoji: card.emoji }),
    onReact: (y) => open('react', y),
    onMore: () => open('more'),
    onNews: card.news ? () => openLink(card.news!.url) : undefined,
    onTag: (tag) => router.push({ pathname: '/hashtag/[tag]', params: { tag } }),
    onVote: (label) => {
      const option = card.poll?.options.find((o) => o.label === label);
      if (option) changes.vote.mutate({ id: card.id, option: option.id });
    },
  };
}

function useMoves(changes: Changes, show: Show, say: Say) {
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
  const save = (card: Shown) => {
    show(null);
    changes.save.mutate({ id: card.id, saved: !card.saved }, {
      onError: failed,
      onSuccess: () => say({ message: card.saved ? 'Removed from saved' : 'Saved', tick: !card.saved }),
    });
  };
  const hide = (card: Shown) => {
    show(null);
    changes.hide.mutate({ id: card.id, hidden: true }, {
      onError: failed,
      onSuccess: () =>
        say({ message: 'Post hidden', action: { label: 'Undo', onPress: () => changes.hide.mutate({ id: card.id, hidden: false }) } }),
    });
  };
  const copy = (card: Shown) => {
    show(null);
    void Clipboard.setStringAsync(card.body).then(() => say({ message: 'Text copied' }));
  };
  const outside = (card: Shown) => {
    show(null);
    void Share.share({ message: shareText(card.body, card.news?.url) });
  };
  return { repost, remove, save, hide, copy, outside };
}

type Moves = ReturnType<typeof useMoves>;

function moreActions(card: Shown, viewer: Viewer, show: Show, moves: Moves): SheetAction[] {
  const mine = card.author_id === viewer.id;
  const actions: SheetAction[] = [
    { label: 'React', onPress: () => show({ kind: 'react', card, y: 420 }) },
    { label: card.saved ? 'Remove from saved' : 'Save', onPress: () => moves.save(card) },
  ];
  if (mine) {
    actions.push({ label: 'Edit', onPress: () => { show(null); toCompose({ edit: card.id }); } });
    actions.push({ label: 'Delete', destructive: true, onPress: () => show({ kind: 'delete', card, y: 0 }) });
    return actions;
  }
  actions.push({ label: 'Hide', onPress: () => moves.hide(card) });
  if (viewer.owner) actions.push({ label: 'Remove post', destructive: true, onPress: () => show({ kind: 'delete', card, y: 0 }) });
  else actions.push({ label: 'Report', onPress: () => show({ kind: 'report', card, y: 0 }) });
  return actions;
}

type OverlayProps = {
  open: NonNullable<Open>;
  viewer: Viewer;
  who: Who;
  moves: Moves;
  changes: Changes;
  show: Show;
  say: Say;
};

/** The one sheet or question that is open over the posts. */
function PostSheet({ open, viewer, who, moves, changes, show, say }: OverlayProps) {
  const { card, kind } = open;
  const close = () => show(null);
  const author = member(who, card.author_id);
  const quote = () => { close(); toCompose({ quote: card.id }); };
  const react = (emoji: string) => { close(); changes.like.mutate({ id: card.id, emoji }); };

  if (kind === 'repost') {
    return <RepostSheet name={author.name} reposted={card.reposted} onRepost={() => moves.repost(card)} onQuote={quote} onClose={close} />;
  }
  if (kind === 'share') {
    return (
      <ShareSheet
        chats={<ShareChats post={card.id} onSent={(name) => { close(); say({ message: `Sent to ${name}`, tick: true }); }} onFailed={(message) => { close(); say({ message }); }} />}
        saved={card.saved} reposted={card.reposted} onClose={close} onQuote={quote}
        onRepost={() => moves.repost(card)} onSave={() => moves.save(card)}
        onCopy={() => moves.copy(card)} onOutside={() => moves.outside(card)}
      />
    );
  }
  if (kind === 'more') return <MoreMenu actions={moreActions(card, viewer, show, moves)} onClose={close} />;
  if (kind === 'react') return <ReactionPicker y={open.y} picked={card.emoji ?? undefined} onPick={react} onClose={close} />;
  if (kind === 'delete') return <DeleteDialog replies={card.replies} onCancel={close} onDelete={() => moves.remove(card)} />;
  return (
    <ReportFlow
      postId={card.id} memberId={card.author_id} ownerName={viewer.ownerName} onClose={close}
      preview={{ ...author, time: ago(card.created_at), body: card.body }}
      onDone={(message) => { close(); say({ message }); }}
    />
  );
}

export function usePostActions(meId: string | undefined, who: Who): { bind: (card: Shown) => Partial<Post>; overlay: ReactNode } {
  const changes = { ...usePostChanges(), ...usePostKeeping(meId) };
  const [open, show] = useState<Open>(null);
  const [note, say] = useState<ToastProps | null>(null);
  const done = useCallback(() => say(null), []);
  const moves = useMoves(changes, show, say);
  const owner = [...who.values()].find((m) => m.role === 'owner');
  const viewer: Viewer = { id: meId, owner: !!meId && owner?.id === meId, ownerName: owner?.name ?? 'the owner' };

  const overlay = (
    <>
      {open ? <PostSheet open={open} viewer={viewer} who={who} moves={moves} changes={changes} show={show} say={say} /> : null}
      {note ? <Toast {...note} onDone={done} /> : null}
    </>
  );

  return { bind: (shown) => handlers(shown, show, changes), overlay };
}
