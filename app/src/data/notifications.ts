// Notifications: their buttons, what each press does, and showing what is due.
// A push carries words only and the app draws it, closed or open, because a notification the phone
// draws itself has no buttons. While the app runs it also shows what is due itself.
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import * as TaskManager from 'expo-task-manager';
import { z } from 'zod';
import { outgoing, sendMessage } from './chats';
import { newId } from './feed';
import { supabase } from './supabase';

const task = 'hive-notification-action';

const fields = z.object({ kind: z.string().optional(), post: z.string().optional(), chat: z.string().optional(), summary: z.string().optional() });
// From a push service the data can arrive as text.
const asText = <T extends z.ZodType>(shape: T) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }, shape);
const carried = asText(fields);

// A push that just arrived. One with a notification of its own is already on screen.
const words = z.looseObject({ kind: z.string(), title: z.string(), body: z.string() });
const pushed = z.object({ notification: z.null(), data: z.object({ dataString: asText(words) }) });

type Pressed = { actionIdentifier: string; userText?: string; notification: { request: { identifier: string; content: { data?: unknown; dataString?: string } } } };

/** A press that woke the app carries the data as text, under another name. */
const carriedBy = (pressed: Pressed) => {
  const { data, dataString } = pressed.notification.request.content;
  return carried.safeParse(data ?? dataString ?? {});
};

async function userId(): Promise<string | null> {
  return (await supabase.auth.getSession()).data.session?.user.id ?? null;
}

/** A local notification's name is an id of the right shape, so the same press can only write once. */
const clientOf = (pressed: Pressed): string => {
  const name = pressed.notification.request.identifier;
  return z.uuid().safeParse(name).success ? name : newId();
};

async function reply(user: string, to: z.infer<typeof fields>, words: string, client: string) {
  if (to.chat) return sendMessage(user, to.chat, { ...outgoing({ body: words }), client });
  if (to.post) {
    const { error } = await supabase.rpc('write_post', { p_body: words, p_client: client, p_parent: to.post });
    if (error) throw error;
  }
}

/** Liking twice would take the like back, so it is checked first. */
async function like(post: string) {
  const me = (await supabase.rpc('me')).data;
  const had = await supabase.from('likes').select('post_id').eq('post_id', post).eq('member_id', me ?? '').limit(1);
  if (!had.error && !had.data.length) await supabase.rpc('toggle_like', { p_post: post });
}

// With the app running, a press reaches both the task and the listener.
const handled = new Set<string>();

/** A press on one of the buttons. Works with the app closed. */
export async function act(pressed: Pressed) {
  const press = `${pressed.notification.request.identifier} ${pressed.actionIdentifier}`;
  if (handled.has(press)) return;
  handled.add(press);
  try {
    await perform(pressed);
  } catch (failure) {
    // Nothing was done, so the button may be pressed again.
    handled.delete(press);
    throw failure;
  }
}

async function perform(pressed: Pressed) {
  const to = carriedBy(pressed);
  const user = await userId();
  if (!to.success || !user) return;
  if (pressed.actionIdentifier === 'reply' && pressed.userText?.trim()) await reply(user, to.data, pressed.userText.trim(), clientOf(pressed));
  if (pressed.actionIdentifier === 'like' && to.data.post) await like(to.data.post);
  if (pressed.actionIdentifier === 'mute') await supabase.rpc('snooze', { p_chat: to.data.chat });
  await Notifications.dismissNotificationAsync(pressed.notification.request.identifier);
}

/** A tap on the notification itself opens what it is about. */
export function open(pressed: Pressed) {
  const to = carriedBy(pressed);
  if (!to.success) return;
  if (to.data.chat) router.push(`/chat/${to.data.chat}`);
  else if (to.data.post) router.push(`/post/${to.data.post}`);
  else if (to.data.summary) router.push('/missed');
}

const categoryOf = (kind: string) =>
  kind === 'reply' || kind === 'tag' ? 'post' : kind === 'message' || kind === 'planned' ? 'chat' : undefined;

type Shown = { kind: string; title: string; body: string; data: Record<string, unknown> };

async function show({ kind, title, body, data }: Shown) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { ...data, kind }, categoryIdentifier: categoryOf(kind) },
    trigger: { channelId: kind === 'summary' ? 'summary' : 'messages' },
  });
}

/** Draws a push from the push service. */
export async function arrived(payload: unknown) {
  const read = pushed.safeParse(payload);
  if (!read.success) return;
  const { kind, title, body, ...data } = read.data.data.dataString;
  await show({ kind, title, body, data });
}

// Defined as the file loads, so that it is there when the phone wakes the app for a push or a press.
TaskManager.defineTask<Notifications.NotificationTaskPayload>(task, async ({ data }) => {
  if (data && 'actionIdentifier' in data) await act(data as unknown as Pressed);
  else await arrived(data);
});

const background = { opensAppToForeground: false };
const replyButton = { identifier: 'reply', buttonTitle: 'Reply', textInput: { submitButtonTitle: 'Send', placeholder: 'Reply' }, options: background };
const muteButton = { identifier: 'mute', buttonTitle: 'Mute 1 hour', options: background };

export async function setUpNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  const importance = Notifications.AndroidImportance.DEFAULT;
  await Notifications.setNotificationChannelAsync('messages', { name: 'Replies, tags and messages', importance });
  await Notifications.setNotificationChannelAsync('summary', { name: 'What you missed', importance });
  await Notifications.setNotificationCategoryAsync('post', [replyButton, { identifier: 'like', buttonTitle: 'Like', options: background }, muteButton]);
  await Notifications.setNotificationCategoryAsync('chat', [replyButton, muteButton]);
  await Notifications.registerTaskAsync(task);
}

const due = z.array(z.object({ kind: z.string(), title: z.string(), body: z.string(), data: z.record(z.string(), z.unknown()) }));

/** Shows what is due and not yet shown. Quiet hours are kept by the server. */
export async function showDue() {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  const read = due.safeParse((await supabase.rpc('my_pushes')).data);
  if (!read.success) return;
  for (const push of read.data) await show(push);
}
