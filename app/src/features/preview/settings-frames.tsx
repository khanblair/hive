// Design frames for the settings pages (10-1, 12-9, 10-4 to 10-8, 10-15, 10-17), drawn with the sample words and numbers of each frame.
import { SettingsView } from '../settings/settings-view';
import { BudgetView } from '../settings/budget-view';
import { ActivityView } from '../settings/activity-view';
import { ModelView } from '../settings/model-view';
import { FirstTabView } from '../settings/first-tab-view';
import { ExportView } from '../settings/export-view';
import type { Budget } from '../../data/phase9-cards';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const budget: Budget = {
  month: 0.62,
  today: 0.11,
  talking: 0.38,
  answering: 0.19,
  other: 0.05,
  month_limit: 5,
  day_limit: 0.17,
  projected: 3.84,
  reply_reserve: 20,
  replies_a_day: 40,
};

const blair = { name: 'Akandwanaho Blair', face: 'Blair' };
const grace = { name: 'Grace Atukwatse Byaruhanga', face: 'Grace' };

const model = { provider: 'DeepSeek', model: 'deepseek-v4-pro', keyEnds: '3f9a', readsPictures: true };

export const settingsFrames: Record<string, Frame> = {
  '10-1': {
    render: () => (
      <SettingsView
        owner
        me={blair}
        values={{ people: '3', topics: '5', budget: '$0.62', activity: 'Lively', firstTab: 'For you', blocked: '3', version: '1.0.0' }}
        onBack={nothing}
        onPeople={nothing}
        onAgents={nothing}
        onTopics={nothing}
        onBlocked={nothing}
        onAccount={nothing}
        onBudget={nothing}
        onActivity={nothing}
        onModel={nothing}
        onAlerts={nothing}
        onWriteFirst={nothing}
        onAppearance={nothing}
        onFirstTab={nothing}
        onExport={nothing}
      />
    ),
  },
  '12-9': {
    render: () => (
      <SettingsView
        owner={false}
        me={grace}
        values={{ agents: '1', usage: '12 of 40', myTopics: '4 on', firstTab: 'For you', version: '1.0.0' }}
        onBack={nothing}
        onPeople={nothing}
        onAgents={nothing}
        onTopics={nothing}
        onBlocked={nothing}
        onAccount={nothing}
        onUsage={nothing}
        onAlerts={nothing}
        onWriteFirst={nothing}
        onAppearance={nothing}
        onFirstTab={nothing}
        onExport={nothing}
      />
    ),
  },
  '10-4': {
    render: () => <BudgetView budget={budget} month="January" onBack={nothing} onLimit={nothing} onReserve={nothing} onRepliesPerDay={nothing} />,
  },
  '10-5': {
    render: () => (
      <ActivityView
        level="lively"
        faces={faces('Amara', 'Okello', 'Nakato', 'Kato', 'Baraka', 'Zuri', 'Tendo', 'Sanyu')}
        awakeFrom="07:00"
        awakeTo="23:00"
        busyCount={2}
        plannedCount={2}
        onBack={nothing}
        onLevel={nothing}
        onAwake={nothing}
        onBusy={nothing}
        onPlanned={nothing}
      />
    ),
  },
  '10-6': {
    render: () => <ModelView info={model} test="none" onBack={nothing} onTest={nothing} onProvider={nothing} onModel={nothing} />,
  },
  '10-7': {
    render: () => <ModelView info={model} test={{ ok: true, ms: 800 }} onBack={nothing} onTest={nothing} onProvider={nothing} onModel={nothing} />,
  },
  '10-8': {
    render: () => (
      <ModelView info={model} test={{ ok: false, error: 'key_refused' }} onBack={nothing} onTest={nothing} onProvider={nothing} onModel={nothing} />
    ),
  },
  '10-15': {
    render: () => <FirstTabView value="for_you" onBack={nothing} onPick={nothing} />,
  },
  '10-17': {
    render: () => <ExportView counts={{ posts: 38, chats: 7, pictures: 12 }} onBack={nothing} onMake={nothing} />,
  },
};
