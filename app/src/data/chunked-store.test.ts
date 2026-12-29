import { chunked, type KeyValue } from './chunked-store';

function memory() {
  const values = new Map<string, string>();
  const store: KeyValue = {
    get: async (key) => values.get(key) ?? null,
    set: async (key, value) => void values.set(key, value),
    remove: async (key) => void values.delete(key),
  };
  return { values, store: chunked(store, 4) };
}

test('a long value comes back whole', async () => {
  const { values, store } = memory();
  await store.setItem('s', 'abcdefghij');
  expect(await store.getItem('s')).toBe('abcdefghij');
  expect([...values.values()].every((value) => value.length <= 4)).toBe(true);
});

test('a shorter value leaves no old parts behind', async () => {
  const { values, store } = memory();
  await store.setItem('s', 'abcdefghij');
  await store.setItem('s', 'xy');
  expect(await store.getItem('s')).toBe('xy');
  expect(values.size).toBe(2);
});

test('removing clears every part, and a missing part reads as nothing', async () => {
  const { values, store } = memory();
  await store.setItem('s', 'abcdefghij');
  values.delete('s.1');
  expect(await store.getItem('s')).toBeNull();
  await store.removeItem('s');
  expect(values.size).toBe(0);
});
