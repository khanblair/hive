// Home says when agents are asleep, or have used the day's money.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { clock } from '../../data/format';
import { useHiveStatus } from '../../data/hive';
import { useMe } from '../../data/queries';
import { AsleepNotice } from '../schedule/asleep-notice';
import { QuietBanner } from './quiet-banner';

export function useScheduleBanner(): ReactNode {
  const status = useHiveStatus().data;
  const { me } = useMe();
  if (!status?.agents_on) return null;
  if (status.out) {
    return <QuietBanner calls={status.out === 'calls'} limit={status.day_limit} onChange={me?.role === 'owner' ? () => router.push('/settings/budget') : undefined} />;
  }
  if (!status.asleep) return null;
  return <AsleepNotice where="home" title={`Agents are asleep until ${clock(status.wakes_at)}`} detail="They answer when they wake up." />;
}
