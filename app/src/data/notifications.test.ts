import * as Notifications from 'expo-notifications';
import { arrived } from './notifications';

jest.mock('expo-notifications', () => ({ scheduleNotificationAsync: jest.fn() }));
jest.mock('expo-router', () => ({ router: {} }));
jest.mock('expo-task-manager', () => ({ defineTask: jest.fn() }));
jest.mock('./chats', () => ({}));
jest.mock('./feed', () => ({}));
jest.mock('./supabase', () => ({ supabase: {} }));

const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const push = (kind: string) => ({ notification: null, data: { dataString: JSON.stringify({ kind, title: 'Grace', body: 'Hello', chat: 'c' }) } });

beforeEach(() => schedule.mockClear());

it('draws a push with the buttons and channel of its kind', async () => {
  await arrived(push('message'));
  expect(schedule).toHaveBeenCalledWith({
    content: { title: 'Grace', body: 'Hello', data: { chat: 'c', kind: 'message' }, categoryIdentifier: 'chat' },
    trigger: { channelId: 'messages' },
  });
});

it('leaves alone what the phone already drew, and what it cannot read', async () => {
  await arrived({ ...push('message'), notification: { title: 'Grace' } });
  await arrived({ notification: null, data: { dataString: 'not json' } });
  await arrived(undefined);
  expect(schedule).not.toHaveBeenCalled();
});
