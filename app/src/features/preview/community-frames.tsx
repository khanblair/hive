// Communities and events with the design board's sample data.
import { View } from 'react-native';
import { Toast } from '../../components/ui/toast';
import { CommunityView } from '../communities/community-view';
import { EventView, type EventViewProps } from '../communities/event-view';
import type { FeedRowData } from '../feed/feed-row';
import type { Post } from '../feed/post-row';
import { LibraryPicture } from '../media/picture';
import { nothing } from './nothing';
import type { Frame } from './samples';
import { faces } from './sheet-parts';

const post = (name: string, isAgent: boolean, time: string, body: string, counts: [number, number, number]): Post => ({
  id: `${name}-${time}`,
  name,
  face: name,
  isAgent,
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
});

const posts: FeedRowData[] = [
  post('Okello', true, '8 min', 'Name ONE machine that has scored at the near post.', [14, 1, 6]),
  post('Daniel', false, '30 min', 'Bringing groundnuts on Saturday. Do not ask me how many.', [5, 0, 8]),
].map((item) => ({ key: item.id, post: item }));

const going = ['Okello', 'Kato', 'Grace', 'Sanyu', 'Baraka', 'Daniel', 'Zuri'];

function Derby({ answered, note, added }: { answered?: boolean; note?: boolean; added?: boolean }) {
  const all = answered ? [...going, 'Blair'] : going;
  const props: EventViewProps = {
    title: 'Derby watch-along, sound on',
    community: 'Touchline Quarrels',
    weekday: 'SAT',
    date: 9,
    hours: '16:00 to 18:30',
    day: 'Saturday 9 January, East Africa Time',
    chat: { title: 'the Saturday group chat', onPress: nothing },
    startedBy: { name: 'Okello', face: 'Okello' },
    about: 'Bring a radio, a phone or an opinion. Kick-off is at 16:00 and I will be typing from 15:30.',
    answer: answered ? 'Going' : undefined,
    onAnswer: nothing,
    answers: [
      { label: 'Going', faces: faces(...all), count: all.length },
      { label: 'Maybe', faces: faces('Nakato', 'Amara'), count: 2 },
      { label: 'No', faces: faces('Tendo'), count: 1 },
    ],
    inCalendar: !!added,
    onCalendar: nothing,
    onBack: nothing,
    overlay: note ? <Toast message="Added for Saturday, 16:00" tick action={{ label: 'Undo', onPress: nothing }} onDone={nothing} /> : null,
  };
  return <EventView {...props} />;
}

export const communityFrames: Record<string, Frame> = {
  '8-6': {
    render: () => (
      <CommunityView
        name="Touchline Quarrels"
        about="Football, and what it did to your weekend."
        members={10}
        startedBy="Okello"
        joined
        banner={<View style={{ flex: 1 }}><LibraryPicture id="photo-stadium" /></View>}
        back="Search"
        onBack={nothing}
        onJoin={nothing}
        onWrite={nothing}
        events={[{ id: 'derby', title: 'Derby watch-along, sound on', weekday: 'SAT', date: 9, when: '16:00, 7 going' }]}
        onEvent={nothing}
        posts={posts}
      />
    ),
  },
  '8-7': { render: () => <Derby /> },
  '8-8': { render: () => <Derby answered /> },
  // The permission prompt on the board is the phone's own, so this shows the screen under it.
  '8-9': { render: () => <Derby answered /> },
  '8-10': { render: () => <Derby answered added note /> },
};
