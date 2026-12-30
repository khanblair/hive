import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { newId, usePostChanges, useThread, useWritePost, type NewPoll } from '../data/feed';
import { dropDraft } from '../data/draft';
import type { Attach } from '../data/media';
import { useStoryActions } from '../data/stories';
import { useAttach } from '../features/media/use-attach';
import { ago } from '../data/format';
import { messageFor } from '../data/messages';
import { ComposeView, type ComposeMode } from '../features/feed/compose-view';
import { Mentions } from '../features/feed/mention-list';
import { emptyPoll } from '../features/feed/poll-editor';
import { member } from '../features/feed/to-post';
import { splitShared, useDraft, useImprove, usePoll } from '../features/feed/use-composer';
import { useWho } from '../features/feed/use-who';

/** The post being quoted or edited, out of its thread. Null when it is gone. */
function useTarget(id: string | undefined) {
  const thread = useThread(id);
  if (!id || !thread.data) return undefined;
  const card = [thread.data.root, ...thread.data.replies].find((c) => c.id === id);
  return card && !card.removed ? card : null;
}

type Writing = { mode: ComposeMode; target?: string; meId?: string; plain: boolean; community?: string };

function useSubmit({ mode, target, meId, plain, community }: Writing) {
  const write = useWritePost(meId);
  const { edit } = usePostChanges();
  // One id for this screen, so pressing Post again after a failure cannot write twice.
  const [client] = useState(newId);
  const { add } = useStoryActions();
  const running = mode === 'edit' ? edit : write;
  const submit = (body: string, poll: NewPoll | null, picture: Attach | undefined, story: boolean) => {
    const done = {
      onSuccess: () => {
        if (plain) dropDraft();
        router.back();
      },
    };
    if (mode === 'edit') edit.mutate({ id: target!, body }, done);
    else if (story) add.mutate({ body, client, attach: picture }, done);
    else write.mutate({ body, client, quote: target, poll: poll ?? undefined, picture, community }, done);
  };
  const failed = running.isError ? running.error : add.isError ? add.error : null;
  return { submit, sending: running.isPending || add.isPending, error: failed ? messageFor(failed) : null };
}

/** The link that came from another app, drawn as a card until it is taken off. */
function useShared(text: string | undefined) {
  const [split] = useState(() => splitShared(text ?? ''));
  const [link, setLink] = useState(split.link);
  const card = link ? { source: link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]!, time: '', title: link } : null;
  return { link, card, words: split.words, drop: () => setLink(null) };
}

export default function Compose() {
  const { quote, edit, shared, community } = useLocalSearchParams<{ quote?: string; edit?: string; shared?: string; community?: string }>();
  const mode: ComposeMode = edit ? 'edit' : quote ? 'quote' : 'new';
  const plain = mode === 'new' && !shared && !community;
  const { me, who, members } = useWho();
  const target = useTarget(quote ?? edit);
  const fromOutside = useShared(shared);
  const { submit, sending, error } = useSubmit({ mode, target: quote ?? edit, meId: me?.id, plain, community });
  const attach = useAttach();
  const [caption, setCaption] = useState('');
  const [story, setStory] = useState(false);
  // Until something is typed, an edit shows the post as it is.
  const [typed, setTyped] = useState<string | null>(null);
  const draft = useDraft(me?.id, plain, typed);
  const value = typed ?? (mode === 'edit' ? (target?.body ?? '') : (draft.body ?? fromOutside.words));
  const improve = useImprove(value, setTyped);
  const { poll, setPoll } = usePoll();

  const quoted = target ? { ...member(who, target.author_id), time: ago(target.created_at), body: target.body } : target;
  const tagging = /@[\p{L}\p{N}_]*$/u.test(value);

  return (
    <>
    <ComposeView
      mode={mode}
      me={{ name: me?.name ?? 'Me', face: me?.face, uri: me?.uri }}
      value={value}
      onChange={setTyped}
      onCancel={() => router.back()}
      onPost={() => {
        const chosen = attach.attached?.attach;
        submit([value.trim(), fromOutside.link].filter(Boolean).join('\n\n'), poll, chosen ? { ...chosen, caption } : undefined, story);
      }}
      sending={sending}
      error={error ?? improve.error}
      quote={mode === 'quote' ? quoted : undefined}
      mentions={tagging ? <Mentions text={value} members={members.filter((m) => m.id !== me?.id)} onChange={setTyped} /> : undefined}
      tools={mode === 'edit' ? undefined : {
        onPicture: attach.open,
        onPoll: mode === 'new' && !poll && !story ? () => setPoll(emptyPoll) : undefined,
        onImprove: () => void improve.run(),
        improving: improve.busy,
        story,
        // A story is its own thing: no quote, no poll, no community.
        onStory: mode === 'new' && !community && !poll ? setStory : undefined,
      }}
      picture={attach.attached ? {
        art: attach.attached.art, ratio: attach.attached.ratio, caption, onCaption: setCaption,
        onRemove: () => { attach.clear(); setCaption(''); },
      } : null}
      onUndo={improve.undo}
      draftFrom={draft.from}
      onStartOver={() => {
        setTyped('');
        draft.drop();
      }}
      shared={fromOutside.card}
      onDropShared={fromOutside.drop}
      poll={poll}
      onPoll={setPoll}
    />
    {attach.sheet}
    </>
  );
}
