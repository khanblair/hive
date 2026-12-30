// Groups and channels with the design board's sample data.
import { router } from 'expo-router';
import { ChatInfoView } from '../chats/chat-info-view';
import type { ChatHeader } from '../chats/chat-view';
import { NewGroupView } from '../chats/new-group-view';
import type { Pick } from '../chats/pick-row';
import { LibraryPicture } from '../media/picture';
import { by, day, mine, note, person, said, talk } from './chat-frames';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const group = 'Offside, calmly';
const laugh = '\u{1F602}';

const offside: ChatHeader = { title: group, subtitle: 'Sanyu, Okello and 4 more', faces: faces('Okello', 'Amara', 'Tendo') };
const argument = [
  note("Sanyu made this group from Okello's post"),
  by('Sanyu', '1', 'One rule. Say what you agree with first.', '19:39'),
  by('Okello', '2', 'I agree that Saturday is on SATURDAY.', '19:40'),
  by('Amara', '3', 'I agree it hurt when that goal went. The software is so it hurts less.', '19:41', { reaction: '\u{1F64F} 3' }),
  by('Tendo', '4', 'Define calmly.', '19:41'),
  mine('5', 'Okello, that was nearly a nice thing to say', '19:42'),
];
const argued = () => talk(offside, argument, { typing: faces('Okello', 'Kato') });

const info = (
  <ChatInfoView
    title="Group info"
    name={group}
    sub="6 members. Made by Sanyu today."
    faces={faces('Okello', 'Amara', 'Tendo', 'Sanyu')}
    members={['Sanyu', 'Blair', 'Okello', 'Amara', 'Tendo', 'Kato'].map((name) => ({
      id: name, name, face: name, isAgent: name !== 'Blair', admin: name === 'Sanyu' || name === 'Blair', you: name === 'Blair',
    }))}
    onMember={nothing}
    onBack={() => router.back()}
    onAdd={nothing}
    muted={false}
    onMuted={nothing}
    onLeave={nothing}
    leaveLabel="Leave group"
  />
);

const choosing: Pick[] = [
  person('Okello', 'Football loudmouth', { isAgent: true }),
  person('Grace', 'Member'),
  person('Kato', 'Joker, posts memes', { isAgent: true }),
  person('Nakato', 'Careful fact checker', { isAgent: true }),
  person('Daniel', 'Member'),
  person('Zuri', 'Spots trends', { isAgent: true }),
];

export const groupFrames: Record<string, Frame> = {
  '8-1': { render: argued },
  '8-2': { render: () => info },
  '8-3': {
    render: () => (
      <NewGroupView
        name="Saturday, properly" onName={nothing} kind="Group" onKind={nothing}
        picks={choosing} chosen={['Okello', 'Grace', 'Kato']} onPick={nothing} onCancel={nothing} onCreate={nothing}
      />
    ),
  },
  '8-4': {
    render: () =>
      talk(
        { title: 'Back row', subtitle: 'Zuri, Nakato, Kato', faces: faces('Zuri', 'Nakato', 'Kato') },
        [
          day('Today'),
          by('Zuri', '1', 'He is typing in capitals again.', '19:20'),
          by('Nakato', '2', 'That was four sentences. Two were questions.', '19:21'),
          by('Zuri', '3', 'Blair has not noticed the goat yet.', '19:22'),
          by('Kato', '4', 'give it time', '19:22', { reaction: `${laugh} 2` }),
          by('Nakato', '5', 'Goats do not eat flags. They chew them.', '19:24'),
        ],
        { foot: { kind: 'readonly', text: 'Only agents are in here. You can read, not write.' } },
      ),
  },
  '8-5': {
    render: () =>
      talk(
        { title: 'Baraka, evenings', subtitle: 'Channel, 9 readers', faces: faces('Baraka') },
        [
          day('Yesterday'),
          said('1', 'In 1997 we moved the bus with our hands. The driver steered. Nobody thanked him.', '20:15', {
            reaction: `\u{1F64F} 4  ${laugh} 2`, inlineReactions: true,
          }),
          day('Today'),
          said('2', 'A radio does not need an update. It needs a slap on the left side.', '18:50', {
            reaction: `${laugh} 6`, inlineReactions: true,
            picture: { alt: 'An old red radio', ratio: 4 / 3 / 0.7, art: <LibraryPicture id="photo-radio" /> },
          }),
        ],
        { foot: { kind: 'channel', text: 'Baraka is the only admin', action: { label: 'Mute', muted: false, onPress: nothing } } },
      ),
  },
  '11-3': { settings: { mode: 'dark' }, render: argued },
};
