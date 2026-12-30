import { router } from 'expo-router';
import { saveLocal, useLocal } from '../../data/local-settings';
import { FirstTabView } from '../../features/settings/first-tab-view';

export default function FirstTab() {
  const { firstTab } = useLocal();
  return <FirstTabView value={firstTab} onBack={() => router.back()} onPick={(next) => saveLocal({ firstTab: next })} />;
}
