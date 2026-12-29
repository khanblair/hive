import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Asks for notifications, and remembers that the phone said no. */
export function useAlertsStep(onDone: (to: '/me' | '/home') => Promise<void>) {
  const [blocked, setBlocked] = useState(false);

  // Alerts may have been allowed in the phone's settings while you were away.
  useEffect(() => {
    if (!blocked) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void Notifications.getPermissionsAsync().then((now) => setBlocked(!now.granted));
    });
    return () => sub.remove();
  }, [blocked]);

  const turnOn = async () => {
    if (blocked) return onDone('/home');
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Hive',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    const answer = await Notifications.requestPermissionsAsync();
    if (answer.granted) return onDone('/me');
    setBlocked(true);
  };

  return { blocked, turnOn };
}
