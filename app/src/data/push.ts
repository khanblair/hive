// This phone's address for pushes. The server is told once signed in, and forgets it on sign-out.
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { secure, supabase } from './supabase';

const kept = 'hive.push';
let registered = false;
let leaving = false;

export function allowPush() {
  registered = false;
  leaving = false;
}

/** Tells the server where to push. Safe to call often: it tries until it works, then stops. */
export async function registerPushToken() {
  if (registered || leaving) return;
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    if (leaving) return;
    const { error } = await supabase.rpc('register_push_token', { p_token: data });
    if (error) return;
    await secure.setItem(kept, data);
    registered = true;
  } catch {
    // No push service in this build, or no network. What is due still shows while the app runs.
  }
}

/** Call while still signed in. It never stands in the way of signing out. */
export async function forgetPushToken() {
  leaving = true;
  try {
    const token = await secure.getItem(kept);
    if (!token) return;
    await supabase.rpc('forget_push_token', { p_token: token });
    await secure.removeItem(kept);
  } catch {
    // Offline: the next person to sign in on this phone takes the token over.
  }
}
