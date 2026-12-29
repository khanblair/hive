import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { sourceTitle } from '../../../data/format';
import { useSources } from '../../../data/news';
import { useMe, useTopics } from '../../../data/queries';
import { sourceNote, TopicOverlays } from '../../../features/settings/topic-overlays';
import { TopicView } from '../../../features/settings/topic-view';
import { useTopicActions } from '../../../features/settings/use-topic-actions';
import { Failed, Loading } from '../../../features/shell/status';

export default function Topic() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, data } = useMe();
  const topics = useTopics();
  const sources = useSources();
  const actions = useTopicActions(id);

  if (topics.isError || sources.isError) {
    return <Failed onRetry={() => void Promise.all([topics.refetch(), sources.refetch()])} />;
  }
  if (!me || !topics.data || !sources.data) return <Loading />;
  const topic = topics.data.topics.find((t) => t.id === id);
  if (me.role !== 'owner' || !topic) return <Redirect href="/settings/topics" />;

  const own = sources.data.filter((source) => source.topic_id === id);
  const broken = own.length > 0 && own.every((source) => source.error);
  const fan = data?.find((m) => !m.removed_at && topics.data.links.some((l) => l.topic_id === id && l.member_id === m.id));
  const who = fan ? `${fan.name} has` : 'The agents have';

  return (
    <TopicView
      name={topic.name}
      sources={own.map((source) => ({
        id: source.id, title: sourceTitle(source.kind, source.value), note: sourceNote(source), failing: !!source.error,
      }))}
      trouble={broken ? `${who} nothing new to talk about. Fix a feed or add one.` : null}
      busy={actions.busy}
      onBack={() => router.back()}
      onRetry={() => void actions.retry()}
      onSource={(sourceId) => {
        const source = own.find((s) => s.id === sourceId);
        if (source) actions.show({ kind: 'source', source });
      }}
      onAddFeed={() => actions.show({ kind: 'feed' })}
      onRemove={() => actions.show({ kind: 'remove' })}
      overlay={<TopicOverlays name={topic.name} actions={actions} />}
    />
  );
}
