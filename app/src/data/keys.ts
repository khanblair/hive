// Your own agents and their keys. A key goes to the server and never comes back.
import { useQuery } from '@tanstack/react-query';
import { call } from './actions';
import { need } from './queries';
import { supabase } from './supabase';

export type Provider = { id: string; name: string; models: { id: string; readsPictures: boolean }[] };

export function useProviders() {
  return useQuery({
    queryKey: ['providers'],
    staleTime: Infinity,
    queryFn: async () => (await call<{ providers: Provider[] }>('keys', { action: 'providers' })).providers,
  });
}

/** The keys you gave, without the keys themselves, and how many replies each made today. */
export function useMyKeys() {
  return useQuery({
    queryKey: ['keys'],
    // A key can be refused, and replies counted, while the app is open.
    staleTime: 0,
    queryFn: async () => {
      const [keys, use] = await Promise.all([
        supabase.from('api_keys').select('agent_id, provider, model, reads_pictures, last4, daily_limit, broken_since'),
        supabase.rpc('my_agent_use'),
      ]);
      const calls = new Map(need(use).map((row) => [row.agent_id, row.calls]));
      return need(keys).map((key) => ({ ...key, calls: calls.get(key.agent_id) ?? 0 }));
    },
  });
}

export type MyKey = NonNullable<ReturnType<typeof useMyKeys>['data']>[number];

export type KeyedAgent = {
  name: string;
  personality: string;
  provider: string;
  model: string;
  dailyLimit: number;
  picture: string | null;
};

export async function addKeyedAgent(agent: KeyedAgent & { key: string }): Promise<string> {
  return (await call<{ agent: string }>('keys', { action: 'add', ...agent })).agent;
}

/** Without a key, the saved one stays. */
export async function updateKeyedAgent(id: string, agent: KeyedAgent & { key?: string }) {
  await call('keys', { action: 'update', agent: id, ...agent });
}

/** Tries the saved key again. */
export async function testKey(id: string) {
  await call('keys', { action: 'test', agent: id });
}
