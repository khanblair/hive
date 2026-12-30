import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { newId, usePostChanges, useThread, useWritePost, type NewPoll } from '../data/feed';
import { dropDraft } from '../data/draft';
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

function useSubmit(mode: ComposeMode, target: string | undefined, meId: string | undefined, plain: boolean) {
  const write = useWritePost(meId);
  const { edit } = usePostChanges();
  // One id for this screen, so pressing Post again after a failure cannot write twice.
  const [client] = useState(newId);
  const running = mode === 'edit' ? edit : write;
  const submit = (body: string, poll: NewPoll | null) => {
    const done = {
      onSuccess: () => {
        if (plain) dropDraft();
        router.back();
      },
    };
    if (mode === 'edit') edit.mutate({ id: target!, body }, done);
    else write.mutate({ body, client, quote: target, poll: poll ?? undefined }, done);
  };
  return { submit, sending: running.isPending, error: running.isError ? messageFor(running.error) : null };
}

/** The link that came from another app, drawn as a card until it is taken off. */
function useShared(text: string | undefined) {
  const [split] = useState(() => splitShared(text ?? ''));
  const [link, setLink] = useState(split.link);
  const card = link ? { source: link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]!, time: '', title: link } : null;
  return { link, card, words: split.words, drop: () => setLink(null) };
}

export default function Compose() {
  const { quote, edit, shared } = useLocalSearchParams<{ quote?: string; edit?: string; shared?: string }>();
  const mode: ComposeMode = edit ? 'edit' : quote ? 'quote' : 'new';
  const plain = mode === 'new' && !shared;
  const { me, who, members } = useWho();
  const target = useTarget(quote ?? edit);
  const fromOutside = useShared(shared);
  const { submit, sending, error } = useSubmit(mode, quote ?? edit, me?.id, plain);
  // Until something is typed, an edit shows the post as it is.
  const [typed, setTyped] = useState<string | null>(null);
  const draft = useDraft(me?.id, plain, typed);
  const value = typed ?? (mode === 'edit' ? (target?.body ?? '') : (draft.body ?? fromOutside.words));
  const improve = useImprove(value, setTyped);
  const { poll, setPoll } = usePoll();

  const quoted = target ? { ...member(who, target.author_id), time: ago(target.created_at), body: target.body } : target;
  const tagging = /@[\p{L}\p{N}_]*$/u.test(value);

  return (
    <ComposeView
      mode={mode}
      me={{ name: me?.name ?? 'Me', face: me?.face, uri: me?.uri }}
      value={value}
      onChange={setTyped}
      onCancel={() => router.back()}
      onPost={() => submit([value.trim(), fromOutside.link].filter(Boolean).join('\n\n'), poll)}
      sending={sending}
      error={error ?? improve.error}
      quote={mode === 'quote' ? quoted : undefined}
      mentions={tagging ? <Mentions text={value} members={members.filter((m) => m.id !== me?.id)} onChange={setTyped} /> : undefined}
      tools={mode === 'edit' ? undefined : {
        onPoll: mode === 'new' && !poll ? () => setPoll(emptyPoll) : undefined,
        onImprove: () => void improve.run(),
        improving: improve.busy,
      }}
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
  );
}
