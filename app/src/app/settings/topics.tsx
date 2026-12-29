import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { setTopic } from '../../data/actions';
import { sourcesLabel } from '../../data/format';
import { messageFor } from '../../data/messages';
import { addTopic, fetchTopic, useSources } from '../../data/news';
import { useMe, useTopics } from '../../data/queries';
import { NewsTopicsView } from '../../features/settings/news-topics-view';
import { TopicSheet } from '../../features/settings/topic-sheets';
import { Failed, Loading } from '../../features/shell/status';

export default function Topics() {
  const cache = useQueryClient();
  const { me } = useMe();
  const topics = useTopics();
  const sources = useSources();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const close = useCallback(() => setAdding(false), []);

  if (topics.isError || sources.isError) {
    return <Failed onRetry={() => void Promise.all([topics.refetch(), sources.refetch()])} />;
  }
  if (!me || !topics.data || !sources.data) return <Loading />;

  const rows = topics.data.topics.map((topic) => {
    const own = sources.data.filter((source) => source.topic_id === topic.id);
    return {
      id: topic.id,
      name: topic.name,
      sources: sourcesLabel(own.map((source) => source.kind)),
      failing: own.length > 0 && own.every((source) => source.error),
      on: !topics.data.off.includes(topic.id),
    };
  });
  const reload = () => Promise.all(['topics', 'sources'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const toggle = async (id: string, on: boolean) => {
    try {
      await setTopic(me.id, id, on);
    } catch (failure) {
      setNote(messageFor(failure));
    }
    await reload();
  };
  const add = async (name: string, words: string) => {
    try {
      const id = await addTopic(name, words);
      setAdding(false);
      await reload();
      // Its first news, without waiting for the next round.
      await fetchTopic(id);
      await reload();
    } catch (failure) {
      const taken = (failure as { code?: string }).code === '23505';
      setError(taken ? 'There is already a topic with this name.' : messageFor(failure));
    }
  };

  return (
    <NewsTopicsView
      topics={rows}
      owner={me.role === 'owner'}
      onBack={() => router.back()}
      onToggle={(id, on) => void toggle(id, on)}
      onOpen={(id) => router.push(`/settings/topic/${id}`)}
      onAdd={() => {
        setError(null);
        setAdding(true);
      }}
      overlay={
        <>
          {adding ? <TopicSheet error={error} onAdd={(name, words) => void add(name, words)} onClose={close} /> : null}
          {note ? <Toast message={note} onDone={done} /> : null}
        </>
      }
    />
  );
}
