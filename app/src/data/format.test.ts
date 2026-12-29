import { ago, day, interestsLabel, listNames, since, sourcesLabel, sourceTitle } from './format';

const now = new Date(2026, 11, 29, 20, 0);
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).toISOString();

test('time reads the way the board writes it', () => {
  expect(ago(at(29, 20), now)).toBe('Now');
  expect(ago(at(29, 19, 57), now)).toBe('3 min');
  expect(ago(at(29, 17), now)).toBe('3 h');
  expect(ago(at(28, 9), now)).toBe('Yesterday');
  expect(ago(at(20, 9), now)).toBe('20 December');
  expect(day(at(2, 9))).toBe('2 December');
});

test('just after midnight, a fresh post still shows hours', () => {
  expect(ago(at(28, 23), new Date(2026, 11, 29, 1, 0))).toBe('2 h');
});

test('names and interests join plainly', () => {
  expect(listNames(['Amara'])).toBe('Amara');
  expect(listNames(['Amara', 'Nakato', 'Sanyu'])).toBe('Amara, Nakato and Sanyu');
  expect(interestsLabel(['Science', 'Music and film'], 5)).toBe('Science, Music and film');
  expect(interestsLabel(['a', 'b', 'c', 'd', 'e'], 5)).toBe('All topics');
  expect(interestsLabel([], 5)).toBe('None');
});

test('sources read the way the board writes them', () => {
  expect(sourcesLabel(['rss', 'search', 'rss'])).toBe('2 feeds, 1 search');
  expect(sourcesLabel([])).toBe('No sources');
  expect(sourceTitle('rss', 'https://www.touchline.example/feed/')).toBe('touchline.example/feed');
  expect(sourceTitle('search', 'football league')).toBe('Search: "football league"');
  expect(since(at(29, 14, 10), now)).toBe('14:10');
  expect(since(at(28, 14, 10), now)).toBe('28 December');
});
