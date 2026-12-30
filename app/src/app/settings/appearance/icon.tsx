import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Toast } from '../../../components/ui/toast';
import { useAppIcon } from '../../../data/app-icon';
import { AppIconView } from '../../../features/settings/app-icon-view';

export default function AppIcon() {
  const { icon, choose } = useAppIcon();
  const [failed, setFailed] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <AppIconView value={icon} onChange={(id) => void choose(id).catch(() => setFailed(true))} onBack={() => router.back()} />
      {failed ? <Toast message="The icon did not change. Try again." onDone={() => setFailed(false)} /> : null}
    </View>
  );
}
