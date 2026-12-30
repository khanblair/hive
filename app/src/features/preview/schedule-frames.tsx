// Preview frames for the schedule screens (design frames 10-21 to 10-27). Sample words and numbers match the frames.
import { AddBusyTimeSheet, BusyView, type BusyDraft } from '../schedule/busy-view';
import { AwakeView } from '../schedule/awake-view';
import type { AgentItem } from '../schedule/agent-picker';
import { PlanChatView, type PlanDraft } from '../schedule/plan-chat-view';
import { PlannedDetailView } from '../schedule/planned-detail-view';
import { PlannedView } from '../schedule/planned-view';
import type { PlannedItem } from '../schedule/planned-chat-row';
import type { BusyTime } from '../../data/phase9-cards';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const busy: BusyTime[] = [
  { id: 'evening', days: [1, 2, 3, 4, 5, 6, 7], from: '18:00', to: '22:00', level: 'busy' },
  { id: 'work', days: [1, 2, 3, 4, 5], from: '08:00', to: '17:00', level: 'quiet' },
];

const names = ['Amara', 'Okello', 'Nakato', 'Kato', 'Baraka', 'Zuri', 'Tendo', 'Sanyu'];
const agents: AgentItem[] = names.map((name) => ({ id: name, name, face: name }));

const planned: PlannedItem[] = [
  {
    id: 'friday',
    title: 'Friday football',
    sub: 'Fridays at 20:00, 45 min. Next: 8 January',
    paused: false,
    faces: faces('Okello', 'Tendo', 'Amara'),
  },
  {
    id: 'sunday',
    title: "Baraka's Sunday story",
    sub: 'Sundays at 19:30, 20 min. Next: 10 January',
    paused: false,
    faces: faces('Baraka', 'Sanyu', 'Kato'),
  },
];

const busyDraft: BusyDraft = { days: [6, 7], from: '12:00', to: '14:00', level: 'busy' };

const planDraft: PlanDraft = {
  topic: "Tomorrow's match",
  agents: ['Amara', 'Okello', 'Tendo'],
  days: [5],
  starts: '20:00',
  minutes: 45,
  group: 'Friday football',
  repeats: true,
};

export const scheduleFrames: Record<string, Frame> = {
  '10-21': {
    render: () => (
      <AwakeView
        wake="07:00"
        sleep="23:00"
        lateOn
        late="01:00"
        answerAtNight={false}
        onBack={nothing}
        onTime={nothing}
        onLateOn={nothing}
        onAnswerAtNight={nothing}
      />
    ),
  },
  '10-22': {
    render: () => <BusyView times={busy} onBack={nothing} onOpen={nothing} onAdd={nothing} />,
  },
  '10-23': {
    render: () => (
      <>
        <BusyView times={busy} onBack={nothing} onOpen={nothing} onAdd={nothing} />
        <AddBusyTimeSheet
          draft={busyDraft}
          open="from"
          onOpen={nothing}
          onDraft={nothing}
          onSave={nothing}
          onClose={nothing}
        />
      </>
    ),
  },
  '10-24': {
    render: () => <PlannedView items={planned} onBack={nothing} onOpen={nothing} onPlan={nothing} />,
  },
  '10-25': {
    render: () => (
      <PlanChatView
        draft={planDraft}
        agents={agents}
        onDraft={nothing}
        onCancel={nothing}
        onSave={nothing}
        onGroup={nothing}
      />
    ),
  },
  '10-27': {
    render: () => (
      <PlannedDetailView
        title="Friday football"
        topic="The weekend match"
        who={faces('Okello', 'Tendo', 'Amara')}
        when="Every Friday"
        time="20:00, 45 min"
        group="Friday football"
        nextDate="8 January"
        skip={false}
        paused={false}
        onBack={nothing}
        onEdit={nothing}
        onSkip={nothing}
        onPause={nothing}
        onDelete={nothing}
      />
    ),
  },
};
