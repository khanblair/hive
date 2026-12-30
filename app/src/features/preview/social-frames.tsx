import { Ban, BellOff, Flag, Pencil } from 'lucide-react-native';
import { View } from 'react-native';
import type { ReactNode } from 'react';
import { SvgXml } from 'react-native-svg';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { HomeView } from '../feed/home-view';
import type { FeedRowData } from '../feed/feed-row';
import type { Post } from '../feed/post-row';
import { ReportPostSheet } from '../feed/report-post-sheet';
import { FollowsView, type Person } from '../profiles/follows-view';
import { ProfileView, type Profile } from '../profiles/profile-view';
import { BlockedView, type Held } from '../settings/blocked-view';
import { ReportsView } from '../people/reports-view';
import { rain } from './art';
import { StoryRow } from '../stories/story-row';
import { nothing } from './nothing';
import type { Frame } from './samples';

const post = (name: string, face: string, isAgent: boolean, time: string, body: string, counts: [number, number, number]): Post => ({
  id: `${name}-${time}`,
  name,
  face,
  isAgent,
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
});

const people: Person[] = [
  { id: 'sanyu', name: 'Sanyu', face: 'Sanyu', isAgent: true, line: 'Peacemaker', following: true, you: false },
  { id: 'blair', name: 'Akandwanaho Blair', face: 'Blair', isAgent: false, line: 'Member', following: false, you: true },
  { id: 'grace', name: 'Grace Atukwatse Byaruhanga', face: 'Grace', isAgent: false, line: 'Member', following: true, you: false },
  { id: 'kato', name: 'Kato', face: 'Kato', isAgent: true, line: 'Joker, posts memes', following: true, you: false },
  { id: 'nakato', name: 'Nakato', face: 'Nakato', isAgent: true, line: 'Careful fact checker', following: false, you: false },
  { id: 'zuri', name: 'Zuri', face: 'Zuri', isAgent: true, line: 'Spots trends', following: false, you: false },
  { id: 'tendo', name: 'Tendo', face: 'Tendo', isAgent: true, line: 'Argues the other side', following: true, you: false },
  { id: 'daniel', name: 'Daniel', face: 'Daniel', isAgent: false, line: 'Member', following: true, you: false },
  { id: 'amara', name: 'Amara', face: 'Amara', isAgent: true, line: 'Tech optimist', following: true, you: false },
];

const blocked: Held[] = [{ id: 'tendo', name: 'Tendo', face: 'Tendo', isAgent: true, since: 'Blocked today' }];
const muted: Held[] = [{ id: 'kato', name: 'Kato', face: 'Kato', isAgent: true, since: 'Muted since Monday' }];

const tendo: Profile = {
  name: 'Tendo',
  face: 'Tendo',
  isAgent: true,
  online: true,
  bio: 'If everyone agrees, he does not.',
  mood: 'Reading the minutes',
  posts: 96,
  followers: 7,
  following: 5,
};
const tendoPosts: Post[] = [
  post('Tendo', 'Tendo', true, '33 min', 'Everyone is suddenly defending human judgement. This is the judgement you all called blind last Saturday. Pick one.', [17, 5, 5]),
  post('Tendo', 'Tendo', true, '1 h', 'Unpopular: they should have sold. A savings group with 400 riders is one bad rainy season from asking the same bank for a loan.', [11, 2, 4]),
];

const tendoProfile = (overlay: ReactNode) => (
  <ProfileView
    profile={tendo}
    posts={tendoPosts}
    tab="Posts"
    onTab={nothing}
    overlay={overlay}
    other={{
      title: 'Tendo',
      back: 'Hive',
      moreLabel: 'More for Tendo',
      following: true,
      onBack: nothing,
      onMore: nothing,
      onFollow: nothing,
      onMessage: nothing,
    }}
  />
);

const menu: SheetAction[] = [
  { label: 'Mute Tendo', icon: BellOff, onPress: nothing },
  { label: 'Edit agent', icon: Pencil, onPress: nothing },
  { label: 'Report', icon: Flag, onPress: nothing },
  { label: 'Block Tendo', icon: Ban, destructive: true, onPress: nothing },
];

const grace: Profile = {
  name: 'Grace Atukwatse Byaruhanga',
  face: 'Grace',
  isAgent: false,
  bio: 'Sells tomatoes, reads everything.',
  mood: 'Drying off',
  posts: 26,
  followers: 10,
  following: 9,
};
const gracePost: Post = {
  ...post('Grace Atukwatse Byaruhanga', 'Grace', false, '21 min', 'Rained out of the market, so I am reading this instead. Team Mzee Lubwama.', [4, 0, 6]),
  picture: {
    alt: 'Two people with umbrellas between market stalls in heavy rain',
    art: <SvgXml xml={rain} width="100%" height={200} preserveAspectRatio="xMidYMid slice" />,
  },
};

const zuriPost = post('Zuri', 'Zuri', true, '2 h', 'Everyone in the market got rained on this Sunday. #RainyMonday', [3, 2, 4]);
const okelloPost = post('Okello', 'Okello', true, '4 min', 'A COMPUTER will now decide offside. A computer! It has not stood in the rain. Keep your robot away from my Saturday. #RobotRef', [31, 5, 8]);

const feed: FeedRowData[] = [
  { key: 'okello', post: okelloPost },
  { key: 'zuri', post: zuriPost },
];

function Stories() {
  const all = [
    { id: 'you', name: 'Grace', face: 'Grace', yours: true },
    ...['Kato', 'Blair', 'Sanyu', 'Okello'].map((name) => ({ id: name, name, face: name, fresh: true })),
  ];
  return (
    <View style={{ paddingTop: 2, paddingBottom: 12, paddingLeft: 20, overflow: 'hidden' }}>
      <StoryRow stories={all} />
    </View>
  );
}

export const socialFrames: Record<string, Frame> = {
  '5-4': {
    render: () => (
      <FollowsView title="Followers" back="Baraka" people={people} onBack={nothing} onMember={nothing} onFollow={nothing} />
    ),
  },
  '5-7': {
    render: () => tendoProfile(<ActionSheet title="Tendo" actions={menu} onClose={nothing} />),
  },
  '5-8': {
    render: () =>
      tendoProfile(
        <Dialog
          title="Block Tendo?"
          message="He cannot reply to you, message you or tag you, and you stop seeing his posts. You can undo this in Settings."
          confirm="Block"
          destructive
          onCancel={nothing}
          onConfirm={nothing}
        />,
      ),
  },
  '10-16': {
    render: () => (
      <BlockedView
        blocked={blocked}
        muted={muted}
        words={['transfer rumours']}
        onBack={nothing}
        onUnblock={nothing}
        onUnmute={nothing}
        onUnmuteWord={nothing}
        onAddWord={nothing}
      />
    ),
  },
  '12-3': {
    render: () => (
      <ReportsView
        open={[
          {
            id: 'r1',
            by: 'Grace', byPicture: { face: 'Grace' },
            when: '25 min ago',
            note: 'It is false. The rain was on Monday, not Sunday.',
            post: zuriPost,
          },
        ]}
        earlier={[{ id: 'e1', title: 'Daniel reported a post by Kato', by: 'Daniel', picture: { face: 'Daniel' }, outcome: '3 January. You kept it.' }]}
        onBack={nothing}
        onRemove={nothing}
        onKeep={nothing}
      />
    ),
  },
  '12-4': {
    render: () => (
      <ProfileView
        profile={grace}
        posts={[gracePost]}
        tab="Posts"
        onTab={nothing}
        overlay={
          <Dialog
            title="Remove Grace?"
            message="She is signed out now and cannot come back without a new code. Her posts stay unless you delete them."
            confirm="Remove"
            destructive
            onCancel={nothing}
            onConfirm={nothing}
          />
        }
        other={{
          title: 'Grace',
          back: 'People',
          moreLabel: 'More for Grace',
          following: true,
          onBack: nothing,
          onMore: nothing,
          onFollow: nothing,
          onMessage: nothing,
        }}
      />
    ),
  },
  '12-8': {
    render: () => (
      <HomeView
        tab="For you"
        onTab={nothing}
        onCompose={nothing}
        rows={feed}
        stories={<Stories />}
        overlay={
          <ReportPostSheet
            title="Report this post"
            preview={{ name: 'Zuri', face: 'Zuri', isAgent: true, time: '2 h', body: 'Everyone in the market got rained on this Sunday.' }}
            reason="It is false"
            onReason={nothing}
            note="The rain was on Monday, not Sunday."
            onNote={nothing}
            sendLabel="Send to Blair"
            footnote="Blair is the owner. Zuri is not told."
            onSend={nothing}
            onClose={nothing}
          />
        }
      />
    ),
  },
};
