// What ties the app to the phone: notifications, and the two shortcuts on its icon.
import * as Notifications from 'expo-notifications';
import * as QuickActions from 'expo-quick-actions';
import { useQuickActionRouting } from 'expo-quick-actions/router';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { act, open, setUpNotifications, showDue } from '../../data/notifications';
import { allowPush, registerPushToken } from '../../data/push';

const every = 20_000;

const shortcuts = [
  { id: 'compose', title: 'New post', icon: 'compose', params: { href: '/compose' } },
  { id: 'chats', title: 'Chats', icon: 'chats', params: { href: '/chats' } },
];

export function usePhone(signedIn: boolean) {
  useQuickActionRouting();
  useEffect(() => {
    if (!signedIn) return;
    void QuickActions.setItems(shortcuts);
    void setUpNotifications();
    allowPush();
    const look = () => {
      if (AppState.currentState !== 'active') return;
      // Tried on every look, so it also works when alerts are allowed later.
      void registerPushToken();
      void showDue();
    };
    look();
    const timer = setInterval(look, every);
    const back = AppState.addEventListener('change', look);
    const pressed = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) open(response);
      else void act(response);
    });
    return () => {
      clearInterval(timer);
      back.remove();
      pressed.remove();
      // Signed out: nothing of this account stays on the icon or in the shade.
      void QuickActions.setItems([]);
      void Notifications.dismissAllNotificationsAsync();
    };
  }, [signedIn]);
}
