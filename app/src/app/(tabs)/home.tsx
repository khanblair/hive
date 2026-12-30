import { router } from 'expo-router';
import { useState } from 'react';
import { HomeScreen } from '../../features/feed/home-screen';
import type { TabName } from '../../features/feed/home-view';

export default function Home() {
  const [tab, setTab] = useState<TabName>('For you');
  return <HomeScreen tab={tab} onTab={setTab} onCompose={() => router.push('/compose')} />;
}
