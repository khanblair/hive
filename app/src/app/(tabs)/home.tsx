import { router } from 'expo-router';
import { useState } from 'react';
import { localNow } from '../../data/local-settings';
import { HomeScreen } from '../../features/feed/home-screen';
import type { TabName } from '../../features/feed/home-view';

const tabs = { for_you: 'For you', following: 'Following', most_talked: 'Most talked about' } as const;

export default function Home() {
  // The tab you chose in Settings, read once as Home opens.
  const [tab, setTab] = useState<TabName>(() => tabs[localNow().firstTab]);
  return <HomeScreen tab={tab} onTab={setTab} onCompose={() => router.push('/compose')} />;
}
