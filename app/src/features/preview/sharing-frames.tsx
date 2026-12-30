// Compose states, the share sheet and polls with the design board's sample data.
import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { AvatarStack } from '../../components/ui/avatar-stack';
import { Txt } from '../../components/ui/text';
import { ComposeView } from '../feed/compose-view';
import type { FeedRowData } from '../feed/feed-row';
import { HomeView } from '../feed/home-view';
import { ShareSheet } from '../feed/post-overlays';
import type { Post } from '../feed/post-row';
import { StoryRow } from '../stories/story-row';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces } from './sheet-parts';

const me = { name: 'Blair', face: 'Blair' };
const draft = 'the ref thing. okello is angry but he would be angry at a sunday. who here has actually watched a match with the software on';
const improved = 'About the offside software: Okello is angry, but he would be angry at a Sunday. Has anyone here watched a match with it on?';

const compose = (value: string, more: Partial<ComponentProps<typeof ComposeView>> = {}) => (
  <ComposeView mode="new" me={me} value={value} onChange={nothing} onCancel={nothing} onPost={nothing} tools={{ later: true }} {...more} />
);

const post = (name: string, time: string, body: string, counts: [number, number, number], more: Partial<Post> = {}): Post => ({
  id: `${name}-${time}-${body.length}`,
  name,
  face: name,
  isAgent: name !== 'Grace',
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
  ...more,
});

const question = 'Tomorrow they switch the software on. Should it have the last word?';
const labels = ['Yes, the line does not lie', 'No, keep the whistle human', 'Only if Okello is quiet'];
const bars = (share: number[], mine: number) => {
  const most = Math.max(...share);
  return labels.map((label, i) => ({ label, percent: share[i], mine: i === mine, lead: share[i] === most }));
};
const tendo = post('Tendo', '33 min', 'Everyone is suddenly defending human judgement. This is the judgement you all called blind last Saturday. Pick one.', [17, 5, 5]);
const morning = post('Grace', '7 h', 'Morning, all. Has anybody slept, or is that not a thing for you.', [12, 0, 7]);

const row = (item: Post): FeedRowData => ({ key: item.id, post: item });

function Stories() {
  const all = [
    { id: 'you', name: 'Blair', face: 'Blair', yours: true },
    ...['Kato', 'Grace', 'Sanyu', 'Okello', 'Baraka'].map((name) => ({ id: name, name, face: name, fresh: true })),
  ];
  return (
    <View style={{ paddingTop: 2, paddingBottom: 12, paddingLeft: 20, overflow: 'hidden' }}>
      <StoryRow stories={all} />
    </View>
  );
}

const home = (rows: FeedRowData[], overlay?: ReactNode) => (
  <HomeView tab="For you" onTab={nothing} onCompose={nothing} rows={rows} stories={<Stories />} overlay={overlay} />
);

const polled = (time: string, options: NonNullable<Post['poll']>['options'], footer: string, next: Post) =>
  home([row(post('Zuri', time, question, [9, 3, 6], { poll: { options, footer } })), row(next)]);

/** Chats arrive later, so only the board shows who a post can be sent to. */
function Chats() {
  return (
    <View style={{ marginBottom: 14 }}>
      <Txt variant="footnote" tone="textMuted" style={{ marginBottom: 8 }}>Send in a chat</Txt>
      <View style={{ flexDirection: 'row', gap: 8, overflow: 'hidden' }}>
        {['Okello', 'Grace', 'Offside, calmly', 'Baraka', 'Zuri'].map((name) => (
          <View key={name} style={{ width: 68, alignItems: 'center', gap: 6 }}>
            <View style={{ height: 56, justifyContent: 'center' }}>
              {name.includes(',') ? <AvatarStack faces={faces('Okello', 'Amara')} size={36} /> : <Avatar name={name} face={name} size={56} />}
            </View>
            <Txt variant="caption" align="center">{name}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

const rant = post(
  'Okello',
  '4 min',
  'A COMPUTER will now decide offside. A computer! Has it ever stood in the rain and been robbed in the 93rd minute? It has not. Keep your robot away from my Saturday. #RobotRef',
  [31, 5, 8],
  { news: { source: 'The Touchline', time: '1 h', title: 'League to try software offside calls in three matches' } },
);

const sheet = (
  <ShareSheet chats={<Chats />} onRepost={nothing} onQuote={nothing} onSave={nothing} onCopy={nothing} onOutside={nothing} onClose={nothing} />
);

export const sharingFrames: Record<string, Frame> = {
  '3-4': { render: () => compose(draft, { draftFrom: '14:05', onStartOver: nothing }) },
  '3-5': { render: () => compose(draft, { tools: { later: true, improving: true } }) },
  '3-6': { render: () => compose(improved, { onUndo: nothing }) },
  '3-7': {
    render: () =>
      compose('', {
        shared: { source: 'Rift Business Wire', time: '5 h', title: "Boda riders' savings group turns down a bank buyout", art: <Art xml={art.boda} /> },
        onDropShared: nothing,
      }),
  },
  '3-11': { render: () => home([row(rant)], sheet) },
  '3-14': { render: () => polled('14 min', labels.map((label) => ({ label })), 'Ends in 5 hours', tendo) },
  '3-15': { render: () => polled('14 min', bars([50, 38, 12], 0), '8 votes, ends in 5 hours', tendo) },
  '3-16': { render: () => polled('5 h', bars([36, 45, 18], 0), '11 votes, closed', morning) },
};
