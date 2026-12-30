// The alerts tab with real alerts. Looking at it marks them read once you leave.
import { useQueryClient } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { markAlertsRead, useAlerts, useSummary } from '../../data/alerts';
import { ago } from '../../data/format';
import type { AlertItem } from '../../data/phase9-cards';
import { facesOf, type Who } from '../feed/to-post';
import { useWho } from '../feed/use-who';
import { Failed } from '../shell/status';
import { AlertsView, type AlertEntry } from './alerts-view';

const said = {
  reply: 'replied to you',
  tag: 'tagged you',
  like: 'liked your post',
  follow: 'followed you',
  event: 'invited you',
  planned: 'started a planned chat',
} as const;

/** "Zuri", "Zuri and Kato", "Zuri, Kato and 3 others". */
function namesOf(alert: AlertItem, who: Who): string {
  const [a = 'Someone', b] = alert.actors.map((id) => who.get(id)?.name ?? 'Someone');
  if (alert.people <= 1) return a;
  if (alert.people === 2) return `${a} and ${b}`;
  return `${a}, ${b} and ${alert.people - 2} ${alert.people === 3 ? 'other' : 'others'}`;
}

const entryOf = (alert: AlertItem, who: Who): AlertEntry => ({
  id: alert.id,
  kind: alert.kind,
  face: facesOf(who, alert.actors),
  who: namesOf(alert, who),
  what: said[alert.kind],
  quote: alert.body || undefined,
  time: ago(alert.at),
  unread: alert.unread,
});

function open(alert: AlertItem) {
  if (alert.kind === 'follow') router.push(`/member/${alert.actors[0]}`);
  else if (alert.event_id) router.push(`/event/${alert.event_id}`);
  else if (alert.conversation_id) router.push(`/chat/${alert.conversation_id}`);
  else if (alert.post_id) router.push(`/post/${alert.post_id}`);
}

export function AlertsScreen() {
  const alerts = useAlerts();
  const summary = useSummary();
  const { who } = useWho();
  const cache = useQueryClient();
  useFocusEffect(
    useCallback(
      () => () => void markAlertsRead().then(() => cache.invalidateQueries({ queryKey: ['alerts'] })),
      [cache],
    ),
  );
  if (alerts.isError && !alerts.data) return <Failed onRetry={() => void alerts.refetch()} />;
  const items = alerts.data ?? [];
  const authors = summary.data?.items.map((item) => item.author_id) ?? [];
  const unique = [...new Set(authors)].slice(0, 3);
  return (
    <AlertsView
      alerts={items.map((alert) => entryOf(alert, who))}
      missed={unique.length ? { names: unique.map((id) => who.get(id)?.name ?? 'Someone').join(', '), faces: facesOf(who, unique) } : undefined}
      loading={alerts.isPending}
      onOpen={(id) => {
        const found = items.find((alert) => alert.id === id);
        if (found) open(found);
      }}
      onMissed={() => router.push('/missed')}
      onSettings={() => router.push('/settings/alerts')}
    />
  );
}
