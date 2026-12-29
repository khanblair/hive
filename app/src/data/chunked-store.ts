// The phone's secure store takes small values only, and a session is larger than that.

export type KeyValue = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
};

export function chunked(store: KeyValue, size = 1800) {
  const part = (key: string, i: number) => `${key}.${i}`;

  async function count(key: string): Promise<number> {
    return Number((await store.get(key)) ?? 0);
  }

  async function removeItem(key: string): Promise<void> {
    const total = await count(key);
    for (let i = 0; i < total; i++) await store.remove(part(key, i));
    await store.remove(key);
  }

  return {
    async getItem(key: string): Promise<string | null> {
      const total = await count(key);
      if (!total) return null;
      const parts: string[] = [];
      for (let i = 0; i < total; i++) {
        const value = await store.get(part(key, i));
        // A half written value is no value.
        if (value === null) return null;
        parts.push(value);
      }
      return parts.join('');
    },
    async setItem(key: string, value: string): Promise<void> {
      await removeItem(key);
      const total = Math.max(1, Math.ceil(value.length / size));
      for (let i = 0; i < total; i++) await store.set(part(key, i), value.slice(i * size, (i + 1) * size));
      await store.set(key, String(total));
    },
    removeItem,
  };
}
