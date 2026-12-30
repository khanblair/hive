// Settings of the Hive and of you, and whether the agents are up.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  aiStatusSchema, aiTestSchema, budgetSchema, hiveSettingsSchema, mySettingsSchema, statusSchema,
  type AiTest, type HiveSettings, type MySettings,
} from './phase9-cards';
import { need } from './queries';
import { useSession } from './session';
import { supabase } from './supabase';

export function useHiveStatus() {
  const session = useSession();
  return useQuery({
    queryKey: ['hive-status'],
    enabled: !!session,
    refetchInterval: 60_000,
    queryFn: async () => statusSchema.parse(need(await supabase.rpc('hive_status'))),
  });
}

export function useMySettings() {
  const session = useSession();
  return useQuery({
    queryKey: ['my-settings'],
    enabled: !!session,
    queryFn: async () => mySettingsSchema.parse(need(await supabase.rpc('my_settings'))),
  });
}

export type MyPatch = Partial<Omit<MySettings, 'agents' | 'used_today' | 'replies_a_day'>>;

/** Shown at once, and put back if the server refuses. */
export function useSaveMySettings() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (patch: MyPatch) => {
      const { error } = await supabase.rpc('save_my_settings', { p: patch });
      if (error) throw error;
    },
    onMutate: async (patch) => {
      await cache.cancelQueries({ queryKey: ['my-settings'] });
      const before = cache.getQueryData<MySettings>(['my-settings']);
      if (before) cache.setQueryData(['my-settings'], { ...before, ...patch });
      return { before };
    },
    onError: (_error, _patch, context) => cache.setQueryData(['my-settings'], context?.before),
    onSettled: () => cache.invalidateQueries({ queryKey: ['my-settings'] }),
  });
}

/** Every change to a setting or a schedule: run it, then read again. */
export function useHiveChange() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (work: () => PromiseLike<{ error: unknown }>) => {
      const { error } = await work();
      if (error) throw error;
    },
    onSettled: () =>
      Promise.all(['hive-settings', 'hive-status', 'budget', 'my-settings'].map((key) => cache.invalidateQueries({ queryKey: [key] }))),
  });
}

export function useHiveSettings() {
  return useQuery({
    queryKey: ['hive-settings'],
    queryFn: async () => hiveSettingsSchema.parse(need(await supabase.rpc('hive_settings'))),
  });
}

export const saveHive = (patch: Partial<Omit<HiveSettings, 'busy' | 'planned'>>) => () => supabase.rpc('save_hive_settings', { p: patch });

export function useBudget() {
  return useQuery({
    queryKey: ['budget'],
    queryFn: async () => budgetSchema.parse(need(await supabase.rpc('budget_report'))),
  });
}

export function useAiStatus() {
  return useQuery({
    queryKey: ['ai-status'],
    queryFn: async () => aiStatusSchema.parse(need(await supabase.functions.invoke('test-ai', { body: { action: 'status' } }))),
  });
}

/** A server that cannot be reached reads as no connection. */
export async function testAi(): Promise<AiTest> {
  const { data, error } = await supabase.functions.invoke('test-ai', { body: { action: 'test' } });
  return error ? { ok: false, error: 'no_network' } : aiTestSchema.parse(data);
}
