// The alerts list, its unread count and the day's "what you missed".
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { alertsSchema, summarySchema } from './phase9-cards';
import { need } from './queries';
import { useSession } from './session';
import { supabase } from './supabase';

export function useAlerts() {
  const session = useSession();
  return useQuery({
    queryKey: ['alerts'],
    enabled: !!session,
    refetchInterval: 60_000,
    queryFn: async () => alertsSchema.parse(need(await supabase.rpc('alerts_list'))),
  });
}

/** Fetches again as soon as a new alert is written. Mounted once, at the root. */
export function useAlertSignals() {
  const session = useSession();
  const cache = useQueryClient();
  const signedIn = !!session;
  useEffect(() => {
    if (!signedIn) return;
    const channel = supabase
      .channel('alerts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, () => void cache.invalidateQueries({ queryKey: ['alerts'] }))
      .subscribe();
    return () => void supabase.removeChannel(channel);
  }, [signedIn, cache]);
}

export function useSummary() {
  const session = useSession();
  return useQuery({
    queryKey: ['summary'],
    enabled: !!session,
    queryFn: async () => summarySchema.parse((await supabase.rpc('summary')).data ?? null),
  });
}

export async function markAlertsRead() {
  await supabase.rpc('mark_alerts_read');
}
