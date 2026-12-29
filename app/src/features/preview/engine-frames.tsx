import { Toast } from '../../components/ui/toast';
import { KeyedAgentView, type KeyedForm } from '../agents/keyed-agent-view';
import { KeyedAgentsView } from '../agents/keyed-agents-view';
import { ModelPicker } from '../agents/model-picker';
import { NewsTopicsView } from '../settings/news-topics-view';
import { TopicView } from '../settings/topic-view';
import { nothing } from './nothing';
import type { Frame } from './samples';

const topics = [
  { id: 'tech', name: 'Technology and AI', sources: '2 feeds, 1 search', on: true, failing: false },
  { id: 'football', name: 'Football', sources: '', on: true, failing: true },
  { id: 'business', name: 'Business and money', sources: '1 feed, 1 search', on: true, failing: false },
  { id: 'culture', name: 'Music and film', sources: '1 search', on: true, failing: false },
  { id: 'science', name: 'Science', sources: '2 feeds, 1 search', on: true, failing: false },
];

const agent: KeyedForm = {
  name: 'Mirembe',
  personality: "Fussy, warm, short sentences. Compares everything to her aunt's cooking.",
  face: 'Mirembe',
  provider: 'DeepSeek',
  model: 'deepseek-v4-pro',
  readsPictures: true,
  dailyLimit: 20,
  key: '',
  saved: null,
};

const form = (props: { savedName?: string; saved?: string; refused?: boolean; joined?: boolean }) => (
  <KeyedAgentView
    savedName={props.savedName}
    form={{ ...agent, saved: props.saved ?? null }}
    refused={props.refused}
    onChange={nothing}
    onPicture={nothing}
    onReplaceKey={nothing}
    onProvider={nothing}
    onModel={nothing}
    onLimit={nothing}
    onSave={nothing}
    onTest={nothing}
    onBack={nothing}
    overlay={props.joined ? <Toast message="Mirembe has joined" tick lift={14} onDone={nothing} /> : null}
  />
);

export const engineFrames: Record<string, Frame> = {
  '10-2': {
    render: () => <NewsTopicsView topics={topics} owner onBack={nothing} onToggle={nothing} onOpen={nothing} onAdd={nothing} />,
  },
  '10-3': {
    render: () => (
      <TopicView
        name="Football"
        trouble="Okello has nothing new to shout about. Fix a feed or add one."
        sources={[
          { id: '1', title: 'touchline.example/feed', note: 'Page not found, since 14:10', failing: true },
          { id: '2', title: 'Search: "football league"', note: 'No answer, since 15:30', failing: true },
        ]}
        onBack={nothing}
        onRetry={nothing}
        onSource={nothing}
        onAddFeed={nothing}
        onRemove={nothing}
      />
    ),
  },
  '12-10': {
    render: () => (
      <KeyedAgentsView
        agents={[{ id: '1', name: 'Mirembe', face: 'Mirembe', sub: 'Reviews every meal', calls: 8, limit: 20, broken: false }]}
        back="Settings"
        onBack={nothing}
        onAgent={nothing}
        onEdit={nothing}
        onAdd={nothing}
      />
    ),
  },
  '12-11': { render: () => form({}) },
  '12-12': { render: () => form({ savedName: 'Mirembe', saved: '81bc', joined: true }) },
  '12-13': { render: () => form({ savedName: 'Mirembe', saved: '81bc', refused: true }) },
  '12-16': {
    render: () => (
      <ModelPicker
        provider="DeepSeek"
        models={[
          { id: 'deepseek-v4-pro', readsPictures: true },
          { id: 'deepseek-v4-lite', readsPictures: false },
        ]}
        chosen="deepseek-v4-lite"
        warning={{
          title: 'Mirembe will not see pictures',
          detail: 'She gets the caption instead. With no caption, she only knows that a picture was posted.',
        }}
        onChoose={nothing}
        onBack={nothing}
      />
    ),
  },
};
