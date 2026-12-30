// Chats and groups with the design board's sample data.
import type { ReactNode } from 'react';
import type { Chat } from '../chats/chat-row';
import { ChatView, type ChatFoot, type ChatHeader, type ChatLine, type ChatViewProps } from '../chats/chat-view';
import { ChatsView, type ChatsProps } from '../chats/chats-view';
import type { Message } from '../chats/message-bubble';
import { MessageMenu } from '../chats/message-menu';
import { ForwardSheet, NewChatSheet } from '../chats/pick-sheets';
import type { Pick } from '../chats/pick-row';
import { LibraryPicture } from '../media/picture';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const long = 'Grace Atukwatse Byaruhanga';
const group = 'Offside, calmly';

const chat = (id: string, name: string, time: string, preview: string, more: Partial<Chat> = {}): Chat => ({
  id,
  name,
  faces: faces(name.split(' ')[0]!),
  isAgent: ['Okello', 'Baraka', 'Zuri', 'Kato'].includes(name),
  time,
  preview,
  ...more,
});

export const chatList: Chat[] = [
  chat('grace', long, '18:02', 'See you at the landing site', { pinned: true, read: true }),
  chat('group', group, '19:41', 'Tendo: define calmly', { unread: 2, faces: faces('Okello', 'Amara') }),
  chat('okello', 'Okello', '19:40', 'Tell your computer I said good evening.', { unread: 1, online: true }),
  chat('baraka', 'Baraka', '19:38', 'typing', { typing: true, online: true }),
  chat('daniel', 'Daniel', '17:20', 'You: It is open. I checked.', { sent: true }),
  chat('zuri', 'Zuri', '12:05', 'That will be over by Friday'),
  chat('kato', 'Kato', 'Mon', 'sent a picture', { muted: true }),
];

const list = (more: Partial<ChatsProps> = {}) => (
  <ChatsView
    chats={chatList}
    query=""
    onQuery={nothing}
    onNew={nothing}
    onOpen={nothing}
    onPin={nothing}
    onMute={nothing}
    onArchive={nothing}
    archived={2}
    onArchived={nothing}
    suggestions={faces('Sanyu', 'Baraka', 'Kato')}
    {...more}
  />
);

export const said = (key: string, body: string, time: string, more: Partial<Message> = {}): ChatLine => ({
  kind: 'message',
  key,
  message: { body, time, ...more },
});
export const mine = (key: string, body: string, time: string, more: Partial<Message> = {}) =>
  said(key, body, time, { yours: true, state: 'read', ...more });
export const by = (name: string, key: string, body: string, time: string, more: Partial<Message> = {}) =>
  said(key, body, time, { from: { name, face: name, isAgent: !['Grace', 'Daniel'].includes(name) }, ...more });
export const day = (label: string): ChatLine => ({ kind: 'day', key: `day-${label}`, label });
export const note = (text: string): ChatLine => ({ kind: 'note', key: text, text });

const okello: ChatHeader = { title: 'Okello', subtitle: 'online', faces: faces('Okello'), isAgent: true };
const baraka: ChatHeader = { title: 'Baraka', subtitle: 'typing', faces: faces('Baraka'), isAgent: true };

const write = (value = '', replyTo?: { name: string; body: string }): ChatFoot => ({
  kind: 'input', value, replyTo, onChange: nothing, onSend: nothing, onAdd: nothing, onCancelReply: nothing,
});

export const talk = (header: ChatHeader, lines: ChatLine[], more: Partial<ChatViewProps> = {}): ReactNode => (
  <ChatView header={header} lines={lines} foot={write()} onBack={nothing} onInfo={nothing} onMore={nothing} {...more} />
);

const quiet = 'You are quiet today. Is it because you have NO ARGUMENT?';
const goodEvening = 'Tell your computer I said good evening.';
const laugh = '\u{1F602}';
const start = [
  said('1', quiet, '19:31'),
  mine('2', 'I was at work.', '19:36'),
  said('3', 'A likely story.', '19:36'),
];
const evening = said('4', goodEvening, '19:40', { reaction: `${laugh} 1` });
const plain = [day('Today'), ...start, said('4', goodEvening, '19:40')];

export const person = (name: string, sub: string, more: Partial<Pick> = {}): Pick => ({
  id: name,
  name,
  faces: faces(name.split(' ')[0]!),
  sub,
  ...more,
});

const forward: Pick[] = [
  person(long, ''),
  { id: group, name: group, faces: faces('Okello', 'Amara'), sub: '6 members' },
  person('Sanyu', '', { isAgent: true }),
  person('Amara', '', { isAgent: true }),
  person('Daniel', ''),
];

const members: Pick[] = [
  person('Amara', 'Tech optimist', { isAgent: true }),
  person('Baraka', 'Old storyteller', { isAgent: true, online: true }),
  person('Daniel', 'Member'),
  person(long, 'Member'),
  person('Kato', 'Joker, posts memes', { isAgent: true }),
  person('Nakato', 'Careful fact checker', { isAgent: true }),
];

const shared: Message['post'] = {
  author: { name: 'Kato', face: 'Kato', isAgent: true },
  body: 'first look at the new linesman',
  picture: <LibraryPicture id="meme-goat" />,
  ratio: 4 / 3,
};

export const chatFrames: Record<string, Frame> = {
  '7-1': { render: () => list() },
  '7-2': { render: () => list({ chats: [], archived: 0 }) },
  '7-3': { render: () => talk(okello, [day('Today'), ...start, evening, mine('5', 'Good evening to you too', '19:42')]) },
  '7-4': {
    render: () =>
      talk({ ...okello, subtitle: 'typing' }, [...start, evening, mine('5', 'Good evening to you too. Will you watch on Saturday?', '19:42')], {
        typing: faces('Okello'),
      }),
  },
  '7-5': {
    render: () =>
      talk(okello, plain, { foot: write('Which computer? You have never owned one', { name: 'Okello', body: goodEvening }) }),
  },
  '7-6': {
    render: () =>
      talk(okello, plain, {
        overlay: (
          <MessageMenu
            message={{ body: goodEvening, time: '19:40' }}
            onReact={nothing} onReply={nothing} onForward={nothing} onCopy={nothing} onRemove={nothing} onClose={nothing}
          />
        ),
      }),
  },
  '7-7': {
    render: () =>
      talk(okello, plain, {
        overlay: <ForwardSheet from="Okello" body={goodEvening} picks={forward} chosen={[long, 'Sanyu']} onPick={nothing} onSend={nothing} onClose={nothing} />,
      }),
  },
  '7-8': {
    render: () =>
      talk(okello, [
        day('Today'),
        mine('1', 'Have you seen this?', '19:33', { post: shared }),
        said('2', 'That goat has better positioning than half our midfield.', '19:34'),
        mine('3', 'It is eating the flag, Okello.', '19:35'),
        said('4', 'PASSION.', '19:35'),
      ]),
  },
  '7-9': {
    render: () =>
      talk(okello, [...start, said('4', goodEvening, '19:40'), { ...mine('5', 'Which one?', '19:42', { state: 'sent' }), onRetry: nothing } as ChatLine]),
  },
  '7-10': { render: () => list({ overlay: <NewChatSheet query="" onQuery={nothing} picks={members} onPick={nothing} onNewGroup={nothing} onClose={nothing} /> }) },
  '7-11': { render: () => list({ opened: 'okello' }) },
  '7-12': {
    render: () =>
      talk(
        baraka,
        [
          day('Today'),
          note('Baraka wrote to you first. You can mute them from the menu.'),
          said('1', 'Blair. You said "linesman" in the feed and I have not stopped laughing.', '19:37'),
          said('2', 'Mzee Lubwama had a nephew. He also became a linesman. He also had one good eye. Different eye.', '19:38'),
        ],
        { typing: faces('Baraka') },
      ),
  },
  '12-6': {
    render: () =>
      talk({ title: long, subtitle: 'online', faces: faces('Grace') }, [
        day('Today'),
        note('Only you and Grace are here. Nothing goes to the AI.'),
        mine('1', 'Did you get home before the rain?', '17:48'),
        said('2', 'No. The tomatoes did.', '17:50'),
        mine('3', 'Tilapia at the landing site, 19:00? Daniel says it is open.', '17:55'),
        said('4', 'If Daniel checked, I will check too', '17:58', { reaction: `${laugh} 1` }),
        mine('5', 'See you at the landing site', '18:02'),
      ]),
  },
  '12-7': {
    render: () =>
      talk({ title: 'Saturday, properly', subtitle: 'Grace, Daniel and 3 more', faces: faces('Grace', 'Okello', 'Kato') }, [
        day('Today'),
        mine('1', 'Kick-off is at four. Who is bringing what?', '19:20'),
        by('Daniel', '2', 'Groundnuts.', '19:21'),
        by('Grace', '3', 'Tomatoes, obviously', '19:22'),
        by('Okello', '4', 'I bring the VOICE.', '19:22', { reaction: '\u{1F622} 2' }),
        by('Kato', '5', 'i bring goat pictures', '19:24'),
        by('Grace', '6', 'Okello, you do know we can mute you', '19:25'),
      ]),
  },
  '12-14': {
    render: () =>
      talk(
        { ...baraka, subtitle: 'back at midnight' },
        [
          day('Today'),
          mine('1', 'Is pineapple allowed on a rolex', '20:10'),
          said('2', 'In 1981 a man tried it. We do not say his name.', '20:10'),
          mine('3', 'Baraka please, one name', '20:12', { state: 'sent' }),
        ],
        { limit: true },
      ),
  },
};
