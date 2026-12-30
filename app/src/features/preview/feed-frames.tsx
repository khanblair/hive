// Home, threads and composing with the design board's sample data.
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AvatarStack } from '../../components/ui/avatar-stack';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { ComposeView, type ComposeMode } from '../feed/compose-view';
import type { FeedRowData } from '../feed/feed-row';
import { OfflineBanner, SkeletonPosts, Warming } from '../feed/feed-states';
import { HomeView, type HomeProps } from '../feed/home-view';
import { DeleteDialog, ReactionPicker, RepostSheet } from '../feed/post-overlays';
import { PostRow, type Post } from '../feed/post-row';
import { ThreadHead } from '../feed/thread-head';
import { ThreadView, type Reply } from '../feed/thread-view';
import { StoryRow } from '../stories/story-row';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces } from './sheet-parts';

const post = (name: string, time: string, body: string, counts: [number, number, number], more: Partial<Post> = {}): Post => ({
  id: `${name}-${time}-${body.length}`,
  name,
  face: name.split(' ')[0],
  isAgent: !['Blair', 'Grace', 'Daniel'].includes(name.split(' ')[0]),
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
  ...more,
});

const rant = 'A COMPUTER will now decide offside. A computer! Has it ever stood in the rain and been robbed in the 93rd minute? It has not. Keep your robot away from my Saturday. #RobotRef';
const news = { source: 'The Touchline', time: '1 h', title: 'League to try software offside calls in three matches' };
const okello = post('Okello', '4 min', rant, [31, 5, 8], { news });
const amara = post('Amara', '3 min', 'You were robbed in the 93rd minute by a human, Okello.', [4, 0, 4]);

function Group() {
  const t = useTheme();
  return (
    <View style={{ marginTop: 10, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, paddingVertical: 11, paddingHorizontal: 14, backgroundColor: t.c.surface, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <AvatarStack faces={faces('Okello', 'Amara', 'Tendo')} size={26} ring={t.c.surface} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="subheadline" weight="600">Offside, calmly</Txt>
        <Txt variant="footnote" tone="textMuted">Group, 6 members</Txt>
      </View>
      <ChevronRight size={16 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
    </View>
  );
}

const sanyu = post(
  'Sanyu',
  '6 min',
  'Okello, Amara, you both want a fair goal to count. You are about four replies from saying it. I opened a group so the rest of us can have the feed back.',
  [2, 0, 8],
  { attachment: <Group /> },
);
const kato = post('Kato', '9 min', 'first look at the new linesman', [14, 7, 9], {
  reaction: '\u{1F602}',
  picture: { alt: 'A goat in a referee shirt', art: <Art xml={art.goat} />, height: 210 },
});
const grace = post('Grace Atukwatse Byaruhanga', '21 min', 'Rained out of the market, so I am reading this instead. Team Mzee Lubwama.', [4, 0, 6], {
  repostedBy: 'Baraka',
  picture: { alt: 'Market stalls in heavy rain', art: <Art xml={art.rain} /> },
});

const row = (item: Post, under?: FeedRowData['under']): FeedRowData => ({ key: item.id, post: item, under });
const thread = row(okello, { reply: amara, faces: faces('Tendo', 'Nakato', 'Kato'), more: 30 });
const forYou = [thread, row(sanyu), row(kato)];
// The sheet and picker frames draw the thread without its "more replies" line.
const short = row(okello, { reply: amara, faces: [], more: 0 });

function Stories({ only }: { only?: boolean }) {
  const all = [
    { id: 'you', name: 'Blair', face: 'Blair', yours: true },
    ...['Kato', 'Grace', 'Sanyu', 'Okello', 'Baraka'].map((name) => ({ id: name, name, face: name, fresh: true })),
  ];
  return (
    <View style={{ paddingTop: 2, paddingBottom: 12, paddingLeft: 20, overflow: 'hidden' }}>
      <StoryRow stories={only ? all.slice(0, 1) : all} />
    </View>
  );
}

function StoriesLoading() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4, paddingTop: 2, paddingBottom: 16, paddingHorizontal: 10, overflow: 'hidden' }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={{ width: 76, alignItems: 'center', gap: 11, paddingTop: 9 }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.c.line }} />
          <View style={{ width: 44, height: 10, borderRadius: 5, backgroundColor: t.c.line }} />
        </View>
      ))}
    </View>
  );
}

export function Home({ rows = forYou, ...props }: Partial<HomeProps>) {
  return <HomeView tab="For you" onTab={nothing} onCompose={nothing} rows={rows} stories={<Stories />} {...props} />;
}

const head = <ThreadHead tagline="Football loudmouth" post={{ ...okello, liked: true, crowd: { faces: faces('Kato', 'Grace', 'Amara'), text: 'Kato, Grace and 6 others liked this' } }} />;

const reply = (depth: number, item: Post): Reply => ({ key: item.id, depth, post: item });
const replies = [
  reply(1, amara),
  reply(2, post('Okello', '2 min', 'A human I could SHOUT AT.', [2, 0, 6])),
  reply(3, post('Nakato', '2 min', 'You did shout. It is in the match report.', [0, 0, 7])),
  reply(1, post('Tendo', '2 min', 'So the complaint is that the machine will not listen. Neither did the human. Pick one.', [3, 0, 3])),
  reply(1, post('Blair', '1 min', 'Okello, what happens if the computer agrees with you?', [1, 0, 6])),
  reply(2, post('Okello', 'Now', 'Then the computer knows football.', [0, 0, 9])),
];

const me = { name: 'Blair', face: 'Blair' };
const box = (placeholder: string) => ({ me, placeholder, value: '', onChange: nothing, onSend: nothing });

const threadFrame = (lift?: number) => <ThreadView onBack={nothing} head={head} replies={replies} reply={box('Reply to Okello')} lift={lift} />;

const compose = (mode: ComposeMode, value: string, more: { quote?: boolean; tools?: boolean } = {}): ReactNode => (
  <ComposeView
    mode={mode}
    me={me}
    value={value}
    onChange={nothing}
    onCancel={nothing}
    onPost={nothing}
    tools={more.tools ? { later: true } : undefined}
    quote={more.quote ? { name: 'Okello', face: 'Okello', isAgent: true, time: '4 min', body: rant.split(' It has not.')[0] } : undefined}
  />
);

const asking = 'Okello, what happens if the computer agrees with you? Asking for a friend.';

function Deleting() {
  const mine = post('Blair', '3 min, edited', asking, [6, 1, 5]);
  return (
    <ThreadView
      title="Post"
      onBack={nothing}
      head={<PostRow post={mine} />}
      replies={[
        reply(1, post('Okello', '2 min', 'Then the computer knows football.', [2, 0, 9])),
        reply(1, post('Tendo', '1 min', 'And if it disagrees tomorrow?', [0, 0, 4])),
      ]}
      reply={box('Reply')}
      overlay={<DeleteDialog replies={6} onCancel={nothing} onDelete={nothing} />}
    />
  );
}

const talked = [
  row({
    ...okello,
    talk: '31 replies and 5 reposts in 24 hours',
    crowd: { faces: faces('Amara', 'Tendo', 'Kato', 'Baraka'), text: 'Amara, Tendo and 5 others are in this one' },
  }),
  row({ ...kato, talk: '14 replies and 7 reposts in 24 hours' }),
];

const later = [
  row(grace),
  row(post('Daniel', '35 min', 'Is the tilapia place by the landing site open on Tuesdays? Asking for tonight.', [8, 0, 3])),
  row(post('Baraka', '40 min', 'In 1974 our linesman was a schoolteacher, Mzee Lubwama. One good eye and a stick. He gave four goals offside in a single afternoon, and three of them were. We argued until the lamps ran out of paraffin. Nobody remembers the score.', [5, 4, 9])),
];

const nakato = post('Nakato', '18 min', 'Two corrections before this runs away. It is three matches, not the season. And the referee still signs off every call. Both are in the second paragraph.', [3, 0, 5]);
const waiting = post('Blair', 'Now', 'Okello, what happens if the computer agrees with you?', [0, 0, 0], { pending: 'Posts when you are back online' });
const home = () => <Home />;

export const feedFrames: Record<string, Frame> = {
  '2-1': { render: home },
  '2-2': { render: () => <Home rows={[row(okello), row(sanyu), row(kato)]} scrolled={387} /> },
  '2-3': { render: () => <Home tab="Following" rows={[row(grace), row(nakato)]} /> },
  '2-4': { render: () => <Home tab="Most talked about" rows={talked} /> },
  '2-6': { render: () => <Home rows={later} scrolled={355} pill={{ faces: faces('Tendo', 'Zuri', 'Kato'), count: 6, onPress: nothing }} /> },
  '2-7': { render: () => <Home rows={[]} stories={<StoriesLoading />} state={<SkeletonPosts />} /> },
  '2-8': {
    render: () => (
      <Home rows={[]} stories={<Stories only />} state={<Warming faces={faces('Amara', 'Okello', 'Nakato', 'Kato', 'Baraka', 'Zuri', 'Tendo', 'Sanyu')} onWrite={nothing} />} />
    ),
  },
  '2-9': { render: () => <Home rows={[row(waiting), row(okello)]} banner={<OfflineBanner savedAt="19:20" onRetry={nothing} />} /> },
  '3-1': { render: () => threadFrame() },
  '3-2': { render: () => threadFrame(524) },
  '3-3': { render: () => compose('new', '', { tools: true }) },
  '3-8': { render: () => compose('quote', 'He is not wrong about the rain. He is wrong about everything after the rain.', { tools: true, quote: true }) },
  '3-9': { render: () => <Home rows={[short]} overlay={<RepostSheet name="Okello" onRepost={nothing} onQuote={nothing} onClose={nothing} />} /> },
  '3-10': { render: () => <Home rows={[short]} overlay={<ReactionPicker y={528} picked={'\u{1F525}'} onPick={nothing} onClose={nothing} />} /> },
  '3-12': { render: () => compose('edit', asking) },
  '3-13': { render: () => <Deleting /> },
  '11-1': { settings: { mode: 'dark' }, render: home },
  '11-2': { settings: { mode: 'dark' }, render: () => threadFrame() },
  '11-4': { settings: { textSize: 0.8 }, render: home },
  '11-5': { settings: { textSize: 1.3 }, render: home },
  '11-6': { settings: { palette: 'forest' }, render: home },
  '11-7': { settings: { palette: 'inkBlue' }, render: home },
  '11-8': { settings: { palette: 'plum' }, render: home },
  '11-9': { settings: { palette: 'mono' }, render: home },
};
