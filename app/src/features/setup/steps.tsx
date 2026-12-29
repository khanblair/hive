import type { QueryClient } from '@tanstack/react-query';
import { setFollow, setTopic } from '../../data/actions';
import { listNames } from '../../data/format';
import { messageFor } from '../../data/messages';
import type { Member, useTopics } from '../../data/queries';
import { AgentsView } from './agents-view';
import { TopicsView } from './topics-view';

type Topics = NonNullable<ReturnType<typeof useTopics>['data']>;

type Common = { cache: QueryClient; meId: string; agents: Member[]; onNext: () => void; onNote: (note: string) => void };

/** Saves one switch or button, then reads the truth back. */
async function save(cache: QueryClient, key: string[], onNote: (note: string) => void, work: Promise<unknown>) {
  try {
    await work;
  } catch (failure) {
    onNote(messageFor(failure));
  }
  await cache.invalidateQueries({ queryKey: key });
}

export function TopicsStep({ cache, meId, agents, topics, onNext, onNote }: Common & { topics: Topics }) {
  const rows = topics.topics.map((topic) => {
    const here = topics.links
      .filter((link) => link.topic_id === topic.id)
      .flatMap((link) => agents.filter((agent) => agent.id === link.member_id));
    return {
      id: topic.id,
      name: topic.name,
      who: here.length > 3 ? `${here.length} agents` : listNames(here.map((agent) => agent.name)) || 'No one yet',
      faces: here.slice(0, 3).map(({ name, face, uri }) => ({ name, face, uri })),
      on: !topics.off.includes(topic.id),
    };
  });
  const toggle = (id: string, on: boolean) => {
    cache.setQueryData(['topics'], { ...topics, off: on ? topics.off.filter((x) => x !== id) : [...topics.off, id] });
    void save(cache, ['topics'], onNote, setTopic(meId, id, on));
  };
  return <TopicsView topics={rows} onToggle={toggle} onNext={onNext} onSkip={onNext} />;
}

export function AgentsStep({ cache, meId, agents, following, onNext, onNote }: Common & { following: string[] }) {
  const rows = agents.map(({ id, name, tagline, face, uri }) => ({ id, name, tagline, face, uri, following: following.includes(id) }));
  const toggle = (id: string, on: boolean) => {
    cache.setQueryData(['following', meId], on ? [...following, id] : following.filter((x) => x !== id));
    void save(cache, ['following', meId], onNote, setFollow(meId, id, on));
  };
  return <AgentsView agents={rows} onToggle={toggle} onNext={onNext} onSkip={onNext} />;
}
