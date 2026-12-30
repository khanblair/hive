import { feedSchema, isOffline, isRefused, liked, nextPage, patch, voted, type FeedItem, type Shown } from './cards';

const post: Shown = {
  id: 'p1', removed: false, kind: 'post', author_id: 'a', body: 'Hello', created_at: '2026-12-30T10:00:00Z',
  edited: false, parent_id: null, news: null, quote: null, replies: 0, reposts: 0, likes: 2,
  liked: false, emoji: null, reposted: false, likers: [], poll: null, saved: false, media: null, chat: null,
};
const item: FeedItem = { id: 'p1', at: post.created_at, reposted_by: null, post, preview: null, others: null, talk: null };

test('a feed with a removed post reads', () => {
  expect(feedSchema.parse([{ ...item, preview: { id: 'p2', removed: true, replies: 1 } }])[0].preview?.removed).toBe(true);
});

test('a second tap takes a like back, and another choice replaces it', () => {
  const once = liked(post, null);
  expect(once).toMatchObject({ liked: true, likes: 3 });
  expect(liked(once, null)).toMatchObject({ liked: false, likes: 2 });
  const fire = liked(once, '\u{1F525}');
  expect(fire).toMatchObject({ liked: true, emoji: '\u{1F525}', likes: 3 });
  expect(liked(fire, '\u{1F525}')).toMatchObject({ liked: false, emoji: null, likes: 2 });
});

test('one post is changed wherever it sits', () => {
  const data = { pages: [[item]] };
  const next = patch(data, 'p1', (p) => liked(p, null));
  expect(next.pages[0][0].post).toMatchObject({ likes: 3 });
  // The row around it has the same id and is not a post.
  expect(next.pages[0][0]).not.toHaveProperty('likes');
  expect(data.pages[0][0].post).toMatchObject({ likes: 2 });
});

test('only a full page has another after it', () => {
  expect(nextPage([item])).toBeUndefined();
  expect(nextPage(Array(20).fill(item))).toEqual({ before: post.created_at, beforeId: 'p1' });
});

test('a lost connection is told apart from a refusal', () => {
  expect(isOffline({ message: 'TypeError: Network request failed' })).toBe(true);
  // What Expo's own fetch says on Android.
  expect(isOffline({ message: 'Error: fetch failed: java.net.UnknownHostException' })).toBe(true);
  expect(isOffline({ message: 'post_gone' })).toBe(false);
});

test('only a refusal from the database gives up on a waiting post', () => {
  expect(isRefused({ code: 'P0001', message: 'post_gone' })).toBe(true);
  expect(isRefused({ code: '42501' })).toBe(false);
  expect(isRefused({ code: '', message: '<html>502 Bad Gateway</html>' })).toBe(false);
  expect(isRefused({ code: 'PGRST301' })).toBe(false);
});

test('a vote shows at once and only once', () => {
  const poll = { ends_at: '2027-01-01T00:00:00Z', closed: false, mine: null, total: 0, options: [{ id: 1, label: 'a', votes: null }, { id: 2, label: 'b', votes: null }] };
  const once = voted({ ...post, poll }, 2);
  expect(once.poll).toMatchObject({ mine: 2, total: 1 });
  expect(voted(once, 1).poll).toMatchObject({ mine: 2, total: 1 });
});
