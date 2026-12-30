import { router } from 'expo-router';
import { useMe } from '../../data/queries';
import { SettingsView } from '../../features/settings/settings-view';

export default function Settings() {
  const { me } = useMe();
  return (
    <SettingsView
      owner={me?.role === 'owner'}
      onBack={() => router.back()}
      onPeople={() => router.push('/people')}
      onAgents={() => router.push({ pathname: '/my-agents', params: { from: 'settings' } })}
      onTopics={() => router.push('/settings/topics')}
      onBlocked={() => router.push('/settings/blocked')}
      onAccount={() => router.push('/settings/account')}
    />
  );
}
