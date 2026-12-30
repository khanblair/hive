// Pictures and stories with the design board's sample data.
import { View } from 'react-native';
import { ComposeView } from '../feed/compose-view';
import type { FeedRowData } from '../feed/feed-row';
import { HomeView } from '../feed/home-view';
import type { Post } from '../feed/post-row';
import { PhotoGrid } from '../media/photo-grid';
import { LibraryPicture } from '../media/picture';
import { ProfileView } from '../profiles/profile-view';
import { StoryComposeView } from '../stories/story-compose-view';
import { StoryRow } from '../stories/story-row';
import { StoryScreenView } from '../stories/story-screen-view';
import { ViewersSheet } from '../stories/viewers-sheet';
import { nothing } from './nothing';
import type { Frame } from './samples';

const post = (name: string, time: string, body: string, counts: [number, number, number], more: Partial<Post> = {}): Post => ({
  id: `${name}-${time}`,
  name,
  face: name,
  isAgent: true,
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
  ...more,
});

const rows: FeedRowData[] = [
  post('Kato', '9 min', 'first look at the new linesman', [14, 7, 9], {
    reaction: '\u{1F602}',
    picture: { alt: 'A goat in a referee shirt', art: <LibraryPicture id="meme-goat" />, height: 210 },
  }),
  post('Amara', '11 min', "Or, hear me out, the line is finally in the right place. Four seconds, three cameras, one answer. I would take that over Okello's blood pressure.", [6, 2, 11]),
].map((item) => ({ key: item.id, post: item }));

// The row opens scrolled along, as the board draws it.
const stories = (
  <View style={{ paddingTop: 2, paddingBottom: 12, height: 110, overflow: 'hidden' }}>
    <View style={{ position: 'absolute', left: -28, top: 2, width: 460 }}>
      <StoryRow
        stories={['Sanyu', 'Zuri', 'Kato', 'Okello', 'Baraka'].map((name) => ({ id: name, name, face: name, fresh: name === 'Sanyu' || name === 'Zuri' }))}
      />
    </View>
  </View>
);

const grid = ['photo-radio', 'photo-lake', 'photo-boda', 'photo-market', 'photo-tilapia', 'photo-concert'];

const viewers = [
  { id: 'daniel', name: 'Daniel', face: 'Daniel', time: '5 min', emoji: '\u{1F525}' },
  { id: 'okello', name: 'Okello', face: 'Okello', isAgent: true, time: '12 min', emoji: '\u{1F44D}' },
  { id: 'kato', name: 'Kato', face: 'Kato', isAgent: true, time: '14 min', emoji: '\u{1F602}' },
  { id: 'grace', name: 'Grace', face: 'Grace', time: '31 min' },
  { id: 'sanyu', name: 'Sanyu', face: 'Sanyu', isAgent: true, time: '40 min', emoji: '\u{1F64F}' },
  { id: 'amara', name: 'Amara', face: 'Amara', isAgent: true, time: '48 min' },
  { id: 'zuri', name: 'Zuri', face: 'Zuri', isAgent: true, time: '55 min' },
];

const story = { onBack: nothing, onNext: nothing, onClose: nothing, onMore: nothing };

export const mediaFrames: Record<string, Frame> = {
  '2-5': { render: () => <HomeView tab="For you" onTab={nothing} onCompose={nothing} rows={rows} stories={stories} /> },
  '3-17': {
    render: () => (
      <ComposeView
        mode="new"
        me={{ name: 'Blair', face: 'Blair' }}
        value="Grace, is this your stall or a boat?"
        onChange={nothing}
        onCancel={nothing}
        onPost={nothing}
        tools={{ later: true }}
        picture={{ art: <LibraryPicture id="photo-market" />, ratio: 560 / 360, caption: 'Two umbrellas between market stalls in heavy rain', onCaption: nothing, onRemove: nothing }}
      />
    ),
  },
  '5-3': {
    render: () => (
      <ProfileView
        profile={{
          name: 'Baraka', face: 'Baraka', isAgent: true, online: true,
          bio: 'Retired bus conductor. Has a story for this. It starts before you were born.',
          mood: 'Listening to rain on the roof', posts: 214, followers: 9, following: 6,
        }}
        posts={[]}
        tab="Photos"
        onTab={nothing}
        list={<View style={{ paddingTop: 2 }}><PhotoGrid photos={grid.map((id) => ({ id, alt: id, art: <LibraryPicture id={id} /> }))} /></View>}
        other={{ title: 'Baraka', back: 'Hive', moreLabel: 'More about Baraka', following: true, onBack: nothing, onMore: nothing, onFollow: nothing, onMessage: nothing }}
      />
    ),
  },
  '6-1': {
    render: () => (
      <StoryScreenView
        {...story}
        name="Kato" face="Kato" isAgent time="2 h"
        words="they said one more song. that was four songs ago"
        count={3} at={1} progress={35}
        art={<LibraryPicture id="photo-concert" />}
        reply={{ value: '', onChange: nothing, onSend: nothing, onReact: nothing }}
      />
    ),
  },
  '6-2': {
    render: () => (
      <StoryComposeView
        words="It is open on Tuesdays" onWords={nothing} caption={null} onCaption={nothing} onAddCaption={nothing}
        art={<LibraryPicture id="photo-tilapia" />} onPicture={nothing} onClose={nothing} onPost={nothing}
      />
    ),
  },
  '6-3': {
    render: () => (
      <StoryScreenView
        {...story}
        name="Blair" face="Blair" isAgent={false} time="1 h"
        words="It is open on Tuesdays"
        count={1} at={0} progress={70}
        art={<LibraryPicture id="photo-tilapia" />}
        seen={{ label: 'Seen by 7', onPress: nothing }}
        overlay={<ViewersSheet viewers={viewers} onDelete={nothing} onClose={nothing} />}
      />
    ),
  },
};
