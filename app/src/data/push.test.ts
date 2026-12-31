import * as Notifications from 'expo-notifications';
import { allowPush, forgetPushToken, registerPushToken } from './push';
import { supabase } from './supabase';

jest.mock('expo-constants', () => ({ expoConfig: { extra: { eas: { projectId: 'project' } } } }));
jest.mock('expo-notifications', () => ({ getPermissionsAsync: jest.fn(), getExpoPushTokenAsync: jest.fn() }));
jest.mock('./supabase', () => {
  const kept = new Map<string, string>();
  return {
    supabase: { rpc: jest.fn() },
    secure: {
      getItem: async (name: string) => kept.get(name) ?? null,
      setItem: async (name: string, value: string) => void kept.set(name, value),
      removeItem: async (name: string) => void kept.delete(name),
    },
  };
});

const permission = jest.mocked(Notifications.getPermissionsAsync);
const token = jest.mocked(Notifications.getExpoPushTokenAsync);
const rpc = supabase.rpc as unknown as jest.Mock;

beforeEach(async () => {
  permission.mockResolvedValue({ granted: true } as never);
  token.mockResolvedValue({ type: 'expo', data: 'ExponentPushToken[a]' });
  rpc.mockResolvedValue({ error: null });
  await forgetPushToken();
  allowPush();
  jest.clearAllMocks();
});

test('registers the phone once', async () => {
  await registerPushToken();
  await registerPushToken();
  expect(token).toHaveBeenCalledWith({ projectId: 'project' });
  expect(rpc.mock.calls).toEqual([['register_push_token', { p_token: 'ExponentPushToken[a]' }]]);
});

test('asks for nothing until notifications are allowed', async () => {
  permission.mockResolvedValue({ granted: false } as never);
  await registerPushToken();
  expect(token).not.toHaveBeenCalled();
});

test('tries again after a failure', async () => {
  token.mockRejectedValueOnce(new Error('no push service'));
  await registerPushToken();
  rpc.mockResolvedValueOnce({ error: { message: 'offline' } });
  await registerPushToken();
  await registerPushToken();
  expect(rpc).toHaveBeenCalledTimes(2);
});

test('forgets the phone, and does not register it again while signing out', async () => {
  await registerPushToken();
  rpc.mockClear();
  await forgetPushToken();
  await registerPushToken();
  expect(rpc.mock.calls).toEqual([['forget_push_token', { p_token: 'ExponentPushToken[a]' }]]);
});

test('a failed forget does not throw', async () => {
  await registerPushToken();
  rpc.mockRejectedValueOnce(new Error('offline'));
  await expect(forgetPushToken()).resolves.toBeUndefined();
});
