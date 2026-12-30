import { router } from 'expo-router';
import { useSummary } from '../data/alerts';
import { weekdays } from '../data/format';
import { MissedView } from '../features/alerts/missed-view';
import { facesOf } from '../features/feed/to-post';
import { useWho } from '../features/feed/use-who';
import { Failed, Loading } from '../features/shell/status';

export default function Missed() {
  const summary = useSummary();
  const { who } = useWho();
  if (summary.isError) return <Failed onRetry={() => void summary.refetch()} />;
  if (summary.isPending) return <Loading />;
  const s = summary.data;
  const lines = (s?.items ?? []).map((item) => {
    const name = who.get(item.author_id)?.name ?? 'Someone';
    const replies = item.replies ? ` ${item.replies} ${item.replies === 1 ? 'reply' : 'replies'}.` : '';
    return { id: item.post_id, face: facesOf(who, [item.author_id])[0] ?? { name }, text: `${name}: ${item.excerpt}${replies}` };
  });
  return (
    <MissedView
      day={s ? weekdays[new Date(`${s.day}T12:00:00`).getDay()]! : 'Today'}
      period={s ? `${s.from} to ${s.to}` : ''}
      lines={lines}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/alerts'))}
      onLine={(id) => router.push(`/post/${id}`)}
    />
  );
}
