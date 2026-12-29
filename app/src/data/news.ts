// Topics and where their news comes from. Only the Hive owner may change them.
import { useQuery } from '@tanstack/react-query';
import { call } from './actions';
import type { SourceKind } from './format';
import { need } from './queries';
import { supabase } from './supabase';

export function useSources() {
  return useQuery({
    queryKey: ['sources'],
    queryFn: async () => {
      const rows = need(
        await supabase.from('sources').select('id, topic_id, kind, value, error, failing_since, last_ok_at').order('kind').order('created_at'),
      );
      return rows.map((row) => ({ ...row, kind: row.kind as SourceKind }));
    },
  });
}

export type Source = NonNullable<ReturnType<typeof useSources>['data']>[number];

const run = async <T extends { error: unknown }>(work: PromiseLike<T>): Promise<T> => {
  const result = await work;
  if (result.error) throw result.error;
  return result;
};

/** A new topic starts with one search, so it has news at once. */
export async function addTopic(name: string, phrase: string): Promise<string> {
  return (await run(supabase.rpc('add_topic', { p_name: name, p_phrase: phrase }))).data as string;
}

export async function removeTopic(topic: string) {
  await run(supabase.rpc('remove_topic', { p_topic: topic }));
}

export async function addFeed(topic: string, address: string) {
  await run(supabase.rpc('add_source', { p_topic: topic, p_kind: 'rss', p_value: address }));
}

export async function removeSource(source: string) {
  await run(supabase.rpc('remove_source', { p_source: source }));
}

/** Reads this topic's sources now. */
export async function fetchTopic(topic: string) {
  await call('ingest', { topic });
}
