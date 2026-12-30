import type { ReactNode } from 'react';
import { sharingFrames } from './sharing-frames';
import { socialFrames } from './social-frames';
import { clockFrames } from './clock-frames';
import { alertFrames } from './alert-frames';
import { appearanceFrames } from './appearance-frames';
import { scheduleFrames } from './schedule-frames';
import { settingsFrames } from './settings-frames';
import { discoveryFrames } from './discovery-frames';
import { groupFrames } from './group-frames';
import { chatFrames } from './chat-frames';
import { communityFrames } from './community-frames';
import { mediaFrames } from './media-frames';
import { engineFrames } from './engine-frames';
import { feedFrames } from './feed-frames';
import { Txt } from '../../components/ui/text';
import { Screen } from '../../components/ui/screen';
import { ThemeProvider, type Settings } from '../../theme/theme';
import { introFrames } from './intro-frames';
import { joinFrames } from './join-frames';
import { manageFrames } from './manage-frames';
import { nothing } from './nothing';
import { profileFrames } from './profile-frames';
import { setupFrames } from './setup-frames';
import { sheet10 } from './sheet-10';
import { sheet11 } from './sheet-11';
import { sheet8 } from './sheet-8';
import { sheet9 } from './sheet-9';
import { TabBarContext, type TabBarData } from '../../components/ui/tab-bar';

export type Frame = { render: () => ReactNode; settings?: Partial<Settings> };

const frames: Record<string, Frame> = {
  ...introFrames,
  ...joinFrames,
  ...setupFrames,
  ...profileFrames,
  ...manageFrames,
  ...engineFrames,
  ...feedFrames,
  ...sharingFrames,
  ...discoveryFrames,
  ...socialFrames,
  ...mediaFrames,
  ...chatFrames,
  ...groupFrames,
  ...communityFrames,
  ...alertFrames,
  ...clockFrames,
  ...appearanceFrames,
  ...scheduleFrames,
  ...settingsFrames,
  ...sheet8,
  ...sheet9,
  ...sheet10,
  ...sheet11,
};

// The counts the board draws on the tab bar.
const tabs = (slug: string): TabBarData => {
  if (['12-10', '12-11', '12-12', '12-13', '12-15', '12-16'].includes(slug)) return { me: { name: 'Grace', face: 'Grace' }, chats: 1, alerts: 1, onSelect: nothing };
  // No chats yet, so none unread.
  if (slug === '7-2') return { me: { name: 'Blair', face: 'Blair' }, chats: 0, alerts: 2, onSelect: nothing };
  // Loading and a brand new Hive have nothing unread.
  const quiet = slug === '2-7' || slug === '2-8';
  return { me: { name: 'Blair', face: 'Blair' }, chats: quiet ? 0 : 3, alerts: quiet ? 0 : slug === '2-6' ? 3 : 2, onSelect: nothing };
};

export function PreviewFrame({ slug }: { slug: string }) {
  const frame = frames[slug];
  return (
    <ThemeProvider settings={{ mode: 'light', ...frame?.settings }}>
      <TabBarContext.Provider value={tabs(slug)}>
        {frame ? (
          frame.render()
        ) : (
          <Screen>
            <Txt style={{ padding: 16 }}>No preview for {slug}</Txt>
          </Screen>
        )}
      </TabBarContext.Provider>
    </ThemeProvider>
  );
}
