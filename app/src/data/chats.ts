// Reading and writing chats. Realtime only says that something changed; the functions say what.
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { newId } from './feed';
import { sendMedia, type Attach } from './media';
import { need } from './queries';
import { useSession } from './session';
import { chatHitsSchema, chatSchema, chatsSchema } from './social-cards';
import { supabase } from './supabase';

export const refreshChats = (cache: QueryClient) =>
  Promise.all(['chats', 'chat'].map((key) => cache.invalidateQueries({ queryKey: [key] })));

/** Looks again whenever a message, a reaction, a read mark or a typing mark changes. */
export function useChatSignals() {
  const cache = useQueryClient();
  const session = useSession();
  useEffect(() => {
    if (!session) return;
    let waiting: ReturnType<typeof setTimeout> | null = null;
    // Several changes at once are one look.
    const look = () => {
      waiting ??= setTimeout(() => {
        waiting = null;
        void refreshChats(cache);
      }, 250);
    };
    const channel = supabase.channel('chats');
    for (const table of ['messages', 'participants', 'message_reactions']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, look);
    }
    channel.subscribe();
    return () => {
      if (waiting) clearTimeout(waiting);
      void supabase.removeChannel(channel);
    };
  }, [cache, session]);
}

/** Says you are here, once a minute while the app is on screen. */
export function usePresence() {
  const session = useSession();
  useEffect(() => {
    if (!session) return;
    const here = () => {
      if (AppState.currentState === 'active') void supabase.rpc('touch').then(() => undefined);
    };
    here();
    const timer = setInterval(here, 60_000);
    const listener = AppState.addEventListener('change', here);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [session]);
}

export function useChats(enabled = true) {
  return useQuery({
    queryKey: ['chats'],
    enabled,
    // Typing and online marks run out without a change being sent.
    refetchInterval: (query) => (query.state.data?.some((chat) => chat.typing.length) ? 5_000 : 30_000),
    queryFn: async () => chatsSchema.parse(need(await supabase.rpc('chats'))),
  });
}

/** How many messages the server hands over at a time. */
const page = 100;

/** One chat. The newest messages come first, and `fetchNextPage` adds the ones before them. */
export function useChat(id: string | undefined) {
  return useInfiniteQuery({
    queryKey: ['chat', id],
    enabled: !!id,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) =>
      chatSchema.parse(need(await supabase.rpc('chat', { p_conversation: id!, p_before: pageParam ?? undefined }))),
    getNextPageParam: (last) => (last.messages.length === page ? last.messages[0]!.at : undefined),
    select: ({ pages }) => ({ ...pages[0]!, messages: [...pages].reverse().flatMap((one) => one.messages) }),
    refetchInterval: (query) => (query.state.data?.pages[0]?.typing.length ? 4_000 : 20_000),
  });
}

export function useChatSearch(query: string) {
  return useQuery({
    queryKey: ['chat-search', query],
    enabled: query.trim().length >= 2,
    queryFn: async () => chatHitsSchema.parse(need(await supabase.rpc('search_chats', { p_query: query }))),
  });
}

export type Outgoing = { body: string; client: string; replyTo?: string; attach?: Attach; post?: string; story?: string };

export const outgoing = (message: Omit<Outgoing, 'client'>): Outgoing => ({ ...message, client: newId() });

export async function sendMessage(userId: string, conversation: string, message: Outgoing) {
  const media = message.attach ? await sendMedia(`chat/${userId}`, message.attach) : undefined;
  return need(
    await supabase.rpc('send_message', {
      p_conversation: conversation, p_body: message.body, p_client: message.client, p_reply_to: message.replyTo,
      p_media: media, p_post: message.post, p_story: message.story,
    }),
  ) as string;
}

export function useSendMessage(conversation: string) {
  const cache = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationKey: ['send', conversation],
    mutationFn: (message: Outgoing) => sendMessage(session!.user.id, conversation, message),
    onSettled: () => refreshChats(cache),
  });
}

export async function openDm(member: string): Promise<string> {
  return need(await supabase.rpc('open_dm', { p_member: member })) as string;
}

type Call = () => PromiseLike<{ error: unknown }>;

/** Every other change to a chat, each followed by a fresh look. */
export function useChatActions() {
  const cache = useQueryClient();
  const run = useMutation({
    mutationFn: async (call: Call) => {
      const { error } = await call();
      if (error) throw error;
    },
    onSettled: () => refreshChats(cache),
  });
  const go = (call: Call) => run.mutateAsync(call);
  return {
    react: (message: string, emoji: string) => go(() => supabase.rpc('react_message', { p_message: message, p_emoji: emoji })),
    remove: (message: string) => go(() => supabase.rpc('delete_message', { p_message: message })),
    forward: (message: string, conversations: string[]) =>
      go(() => supabase.rpc('forward_message', { p_message: message, p_conversations: conversations })),
    pref: (conversation: string, change: { pinned?: boolean; muted?: boolean; archived?: boolean }) =>
      go(() =>
        supabase.rpc('set_chat_pref', {
          p_conversation: conversation, p_pinned: change.pinned, p_muted: change.muted, p_archived: change.archived,
        }),
      ),
    retry: (message: string) => go(() => supabase.rpc('retry_reply', { p_message: message })),
    add: (conversation: string, member: string) =>
      go(() => supabase.rpc('add_to_chat', { p_conversation: conversation, p_member: member })),
    kick: (conversation: string, member: string) =>
      go(() => supabase.rpc('remove_from_chat', { p_conversation: conversation, p_member: member })),
    leave: (conversation: string) => go(() => supabase.rpc('leave_chat', { p_conversation: conversation })),
    join: (conversation: string) => go(() => supabase.rpc('join_channel', { p_conversation: conversation })),
    error: run.error,
  };
}

export async function createGroup(title: string, members: string[], channel: boolean): Promise<string> {
  return need(
    await supabase.rpc('create_group', { p_title: title, p_members: members, p_kind: channel ? 'channel' : 'group' }),
  ) as string;
}

/** Marks the chat read while it is on screen, and each time a new message arrives there. */
export function useMarkRead(conversation: string | undefined, newest: string | undefined, member: boolean) {
  useEffect(() => {
    if (!conversation || !newest || !member) return;
    void supabase.rpc('mark_read', { p_conversation: conversation }).then(() => undefined);
  }, [conversation, newest, member]);
}

/** Says you are writing, at most every few seconds. */
export function useTypingSignal(conversation: string | undefined) {
  const last = useRef(0);
  return () => {
    if (!conversation || Date.now() - last.current < 3_000) return;
    last.current = Date.now();
    void supabase.rpc('set_typing', { p_conversation: conversation }).then(() => undefined);
  };
}
