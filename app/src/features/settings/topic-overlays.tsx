import { ActionSheet } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { Toast } from '../../components/ui/toast';
import { since, sourceTitle } from '../../data/format';
import type { Source } from '../../data/news';
import { FeedSheet } from './topic-sheets';
import type { useTopicActions } from './use-topic-actions';

/** What a source says under its name. */
export function sourceNote(source: Source): string {
  if (source.error) return source.failing_since ? `${source.error}, since ${since(source.failing_since)}` : source.error;
  return source.last_ok_at ? `Read ${since(source.last_ok_at)}` : 'Not read yet';
}

export function TopicOverlays({ name, actions }: { name: string; actions: ReturnType<typeof useTopicActions> }) {
  const { open, close } = actions;
  return (
    <>
      {open?.kind === 'feed' ? <FeedSheet error={actions.error} onAdd={(address) => void actions.add(address)} onClose={close} /> : null}
      {open?.kind === 'source' ? (
        <ActionSheet
          title={sourceTitle(open.source.kind, open.source.value)}
          actions={[{ label: 'Remove source', destructive: true, onPress: () => actions.remove(open.source.id) }]}
          onClose={close}
        />
      ) : null}
      {open?.kind === 'remove' ? (
        <Dialog
          title={`Remove ${name}?`}
          message="Its news stops coming. Old posts stay."
          confirm="Remove"
          destructive
          onCancel={close}
          onConfirm={() => void actions.drop()}
        />
      ) : null}
      {actions.toast ? <Toast message={actions.toast} onDone={actions.done} /> : null}
    </>
  );
}
