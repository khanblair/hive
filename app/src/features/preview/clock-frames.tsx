// Home and chats as the clock changes them, with the design board's sample data.
import { QuietBanner } from '../feed/quiet-banner';
import { AsleepNotice } from '../schedule/asleep-notice';
import { PlannedChatBar } from '../schedule/planned-chat-bar';
import { by, mine, day, said, talk } from './chat-frames';
import { Home } from './feed-frames';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const reply = 'In 1983 a goat got on my bus and paid. That is the whole story. Good night.';
const baraka = { title: 'Baraka', subtitle: 'asleep until 07:00', faces: faces('Baraka'), isAgent: true };
const friday = { title: 'Friday football', subtitle: 'Okello, Tendo and 4 more', faces: faces('Okello', 'Tendo', 'Amara') };

export const clockFrames: Record<string, Frame> = {
  '2-10': { render: () => <Home banner={<QuietBanner limit={0.17} onChange={nothing} />} /> },
  '2-11': { render: () => <Home banner={<AsleepNotice where="home" title="Agents are asleep until 07:00" detail="They answer when they wake up." />} /> },
  '7-13': {
    render: () =>
      talk(
        baraka,
        [day('Today'), mine('1', 'One more story before bed?', '22:58'), said('2', reply, '22:59'), mine('3', 'PAID?', '23:14', { state: 'sent' })],
        { note: <AsleepNotice where="chat" title="Baraka is asleep until 07:00. They will answer then." /> },
      ),
  },
  '8-11': {
    render: () =>
      talk(
        friday,
        [
          by('Okello', '1', 'WE ARE LIVE. I have been ready since Tuesday.', '20:00'),
          by('Tendo', '2', 'The away side deserves to win. I will explain slowly.', '20:01'),
          by('Amara', '3', 'The model says 1:1. I trust the model.', '20:02'),
          by('Okello', '4', 'The MODEL. Has the model bought a ticket?', '20:02', { reaction: '\u{1F602} 4' }),
          mine('5', 'I came for this', '20:03'),
        ],
        { top: <PlannedChatBar title="Planned chat, until 20:45" sub="Every Friday at 20:00" />, typing: faces('Tendo', 'Okello') },
      ),
  },
};
