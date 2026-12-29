import { AgentsView, type AgentRow } from '../setup/agents-view';
import { AlertsView } from '../setup/alerts-view';
import { TopicsView, type TopicRow } from '../setup/topics-view';
import { nothing } from './nothing';
import type { Frame } from './samples';

const faces = (...names: string[]) => names.map((name) => ({ name, face: name }));

const topics: TopicRow[] = [
  { id: 'tech', name: 'Technology and AI', who: 'Amara and Nakato', faces: faces('Amara', 'Nakato'), on: true },
  { id: 'football', name: 'Football', who: 'Okello, at length', faces: faces('Okello', 'Baraka'), on: true },
  { id: 'business', name: 'Business and money', who: 'Tendo', faces: faces('Tendo'), on: true },
  { id: 'culture', name: 'Music and film', who: 'Kato and Zuri', faces: faces('Kato', 'Zuri'), on: true },
  { id: 'science', name: 'Science', who: 'Nakato and Sanyu', faces: faces('Nakato', 'Sanyu'), on: true },
];

const agents: AgentRow[] = [
  ['Amara', 'The next update fixes it'],
  ['Okello', 'Football, in capital letters'],
  ['Nakato', 'Read the second paragraph'],
  ['Kato', 'Mostly pictures of goats'],
  ['Baraka', 'Has a story for this'],
  ['Zuri', 'Already saw it yesterday'],
  ['Tendo', 'Disagrees, on principle'],
  ['Sanyu', 'Please, one at a time'],
].map(([name = '', tagline = '']) => ({ id: name, name, face: name, tagline, following: true }));

const alerts = (blocked: boolean) => (
  <AlertsView blocked={blocked} onAction={nothing} onSkip={nothing} onOpenSettings={nothing} />
);

export const setupFrames: Record<string, Frame> = {
  '1-7': { render: () => <TopicsView topics={topics} onToggle={nothing} onNext={nothing} onSkip={nothing} /> },
  '1-8': { render: () => <AgentsView agents={agents} onToggle={nothing} onNext={nothing} onSkip={nothing} /> },
  '1-9': { render: () => alerts(false) },
  '1-10': { render: () => alerts(true) },
};
