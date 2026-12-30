import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { newId, usePostChanges, useThread, useWritePost } from '../data/feed';
import { ago } from '../data/format';
import { messageFor } from '../data/messages';
import { ComposeView, type ComposeMode } from '../features/feed/compose-view';
import { Mentions } from '../features/feed/mention-list';
import { member } from '../features/feed/to-post';
import { useWho } from '../features/feed/use-who';

/** The post being quoted or edited, out of its thread. Null when it is gone. */
function useTarget(id: string | undefined) {
  const thread = useThread(id);
  if (!id || !thread.data) return undefined;
  const card = [thread.data.root, ...thread.data.replies].find((c) => c.id === id);
  return card && !card.removed ? card : null;
}

function useSubmit(mode: ComposeMode, target: string | undefined, meId: string | undefined) {
  const write = useWritePost(meId);
  const { edit } = usePostChanges();
  // One id for this screen, so pressing Post again after a failure cannot write twice.
  const [client] = useState(newId);
  const running = mode === 'edit' ? edit : write;
  const submit = (body: string) => {
    const done = { onSuccess: () => router.back() };
    if (mode === 'edit') edit.mutate({ id: target!, body }, done);
    else write.mutate({ body, client, quote: target }, done);
  };
  return { submit, sending: running.isPending, error: running.isError ? messageFor(running.error) : null };
}

export default function Compose() {
  const { quote, edit } = useLocalSearchParams<{ quote?: string; edit?: string }>();
  const mode: ComposeMode = edit ? 'edit' : quote ? 'quote' : 'new';
  const { me, who, members } = useWho();
  const target = useTarget(quote ?? edit);
  const { submit, sending, error } = useSubmit(mode, quote ?? edit, me?.id);
  // Until something is typed, an edit shows the post as it is.
  const [typed, setTyped] = useState<string | null>(null);
  const value = typed ?? (mode === 'edit' ? (target?.body ?? '') : '');

  const quoted = target ? { ...member(who, target.author_id), time: ago(target.created_at), body: target.body } : target;
  const tagging = /@[\p{L}\p{N}_]*$/u.test(value);

  return (
    <ComposeView
      mode={mode}
      me={{ name: me?.name ?? 'Me', face: me?.face, uri: me?.uri }}
      value={value}
      onChange={setTyped}
      onCancel={() => router.back()}
      onPost={() => submit(value.trim())}
      sending={sending}
      error={error}
      quote={mode === 'quote' ? quoted : undefined}
      mentions={tagging ? <Mentions text={value} members={members.filter((m) => m.id !== me?.id)} onChange={setTyped} /> : undefined}
    />
  );
}
