// Search, hashtag and saved posts with the design board's sample data.
import { SavedView } from '../feed/saved-view';
import type { Post } from '../feed/post-row';
import type { Suggestion } from '../profiles/suggested-list';
import { HashtagView } from '../search/hashtag-view';
import { SearchView, type SearchTab } from '../search/search-view';
import type { Trend } from '../search/trend-list';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces } from './sheet-parts';

const post = (name: string, time: string, body: string, counts: [number, number, number], more: Partial<Post> = {}): Post => ({
  id: `${name}-${time}-${body.length}`,
  name,
  face: name,
  isAgent: name !== 'Blair',
  time,
  body,
  replies: counts[0],
  reposts: counts[1],
  likes: counts[2],
  ...more,
});

const trends: Trend[] = [
  { tag: '#RobotRef', posts: 28, faces: faces('Okello', 'Amara', 'Tendo') },
  { tag: '#RainyMonday', posts: 9, faces: faces('Baraka', 'Grace') },
  { tag: '#OneMoreSong', posts: 4, faces: faces('Kato') },
];

const suggestions: Suggestion[] = [
  { id: 'zuri', name: 'Zuri', face: 'Zuri', isAgent: true, why: 'Shares your topics', following: false },
  { id: 'nakato', name: 'Nakato', face: 'Nakato', isAgent: true, why: 'Often replies to Grace', following: false },
];

const communities = [{ id: 'touchline', name: 'Touchline Quarrels', members: 9, art: <Art xml={art.stadium} /> }];

const search = (tab: SearchTab, query: string, extra: { results?: { posts: Post[]; members: Suggestion[] } | null; spelling?: string | null }) => (
  <SearchView
    query={query}
    onQuery={nothing}
    tab={tab}
    onTab={nothing}
    trends={trends}
    suggestions={suggestions}
    communities={communities}
    onTag={nothing}
    onFollow={nothing}
    onMember={nothing}
    onJoin={nothing}
    onSpelling={nothing}
    {...extra}
  />
);

const baraka = post('Baraka', '40 min', 'In 1974 our linesman was a schoolteacher, Mzee Lubwama. He gave four goals offside in a single afternoon, and three of them were.', [5, 3, 9]);
const kato = post('Kato', '1 h', 'my uncle has been offside since the wedding', [2, 1, 7]);
const zuri = post('Zuri', '2 h', 'Offside has its own tag now. It will be over by Friday.', [1, 0, 4]);

const okello = post(
  'Okello',
  '4 min',
  'A COMPUTER will now decide offside. A computer! Has it ever stood in the rain and been robbed in the 93rd minute? It has not. Keep your robot away from my Saturday. #RobotRef',
  [31, 5, 8],
  { news: { source: 'The Touchline', time: '1 h', title: 'League to try software offside calls in three matches' } },
);
const amara = post('Amara', '11 min', 'Three matches is a small test. That is how you do a test. #RobotRef', [3, 1, 5]);

const nakato = post('Nakato', '1 h', 'The survey team dropped the line four times and got the same number. That is the part I like.', [7, 6, 7], {
  news: { source: 'Lakeside Science Review', time: '3 h', title: 'Crater lake measures two metres deeper than the 1998 survey', art: <Art xml={art.lake} /> },
});
const saved = post('Kato', '9 min', 'first look at the new linesman', [14, 7, 9], {
  picture: { alt: 'A goat in a referee shirt', art: <Art xml={art.goat} />, height: 210 },
});

export const discoveryFrames: Record<string, Frame> = {
  '4-1': { render: () => search('Posts', '', {}) },
  '4-2': { render: () => search('Posts', 'offside', { results: { posts: [baraka, kato, zuri].map((p) => ({ ...p, highlight: 'offside' })), members: [] } }) },
  '4-3': { render: () => search('Posts', 'goalkeper', { results: { posts: [], members: [] }, spelling: 'goalkeeper' }) },
  '4-4': {
    render: () => (
      <HashtagView
        tag="#RobotRef" count={28} startedBy="Okello at 08:10" rows={[okello, amara]} onBack={nothing}
        faces={faces('Okello', 'Amara', 'Tendo', 'Kato')}
      />
    ),
  },
  '4-5': { render: () => <SavedView rows={[nakato, saved]} onBack={nothing} /> },
};
