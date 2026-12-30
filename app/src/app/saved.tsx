import { router } from 'expo-router';
import { useSaved } from '../data/discovery';
import { SavedView } from '../features/feed/saved-view';
import { toRows } from '../features/feed/rows';
import { usePostActions } from '../features/feed/use-post-actions';
import { useWho } from '../features/feed/use-who';
import { Failed } from '../features/shell/status';

export default function Saved() {
  const { me, who } = useWho();
  const saved = useSaved(!!me);
  const actions = usePostActions(me?.id, who);
  if (saved.isError) return <Failed onRetry={() => void saved.refetch()} />;
  return (
    <SavedView
      rows={toRows(saved.items ?? [], who, actions.bind).map((row) => row.post)}
      loading={saved.isPending}
      onBack={() => router.back()}
      onEnd={() => {
        if (saved.hasNextPage && !saved.isFetchingNextPage) void saved.fetchNextPage();
      }}
      overlay={actions.overlay}
    />
  );
}
