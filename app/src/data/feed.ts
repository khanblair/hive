// Reading and writing posts.
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import { feedSchema, isOffline, isRefused, liked, nextPage, patch, threadSchema, voted, waitingSchema, type FeedItem } from './cards';
import { sendMedia, type Attach } from './media';
import { need } from './queries';
import { hold, keepFeed, outbox, sent } from './saved';
import { supabase } from './supabase';

export type Tab = 'for_you' | 'following' | 'talked';

const first: { before?: string; beforeId?: string } = {};

export function useFeed(tab: Tab | 'profile', meId: string | undefined, author?: string) {
  const query = useInfiniteQuery({
    queryKey: ['feed', tab, author ?? null],
    enabled: !!meId && (tab !== 'profile' || !!author),
    initialPageParam: first,
    // The most talked about are one page.
    getNextPageParam: (page: FeedItem[]) => (tab === 'talked' ? undefined : nextPage(page)),
    queryFn: async ({ pageParam }) =>
      feedSchema.parse(
        need(await supabase.rpc('feed', { p_tab: tab, p_before: pageParam.before, p_before_id: pageParam.beforeId, p_author: author })),
      ),
  });
  const items = query.data?.pages.flat();
  const top = query.data?.pages[0];
  useEffect(() => {
    if (tab === 'for_you' && meId && top) keepFeed(meId, top);
  }, [tab, meId, top]);
  return { ...query, items };
}

export function useThread(id: string | undefined) {
  return useQuery({
    queryKey: ['thread', id],
    enabled: !!id,
    // Answers from agents arrive by themselves.
    refetchInterval: 20_000,
    queryFn: async () => threadSchema.parse(need(await supabase.rpc('thread', { p_post: id! }))),
  });
}

/** Posts waiting above the newest one on screen. */
export function useWaitingPosts(after: string | undefined) {
  const cache = useQueryClient();
  useEffect(() => {
    // Only a signal to look again. What counts is decided by the database.
    const channel = supabase
      .channel('posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, () =>
        void cache.invalidateQueries({ queryKey: ['waiting'] }),
      )
      .subscribe();
    return () => void supabase.removeChannel(channel);
  }, [cache]);

  return useQuery({
    queryKey: ['waiting', after],
    enabled: !!after,
    refetchInterval: 60_000,
    queryFn: async () => waitingSchema.parse(need(await supabase.rpc('new_posts', { p_after: after! }))),
  });
}

/** Everything that shows a post. */
export const refreshPosts = (cache: QueryClient) =>
  Promise.all(['feed', 'thread', 'waiting', 'profile', 'saved', 'tag', 'search', 'trending'].map((key) => cache.invalidateQueries({ queryKey: [key] })));

export type NewPoll = { options: string[]; hours: number };
export type NewPost = {
  body: string;
  client: string;
  parent?: string;
  quote?: string;
  poll?: NewPoll;
  picture?: Attach;
  community?: string;
};

export const newId = (): string =>
  'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));

async function send(post: NewPost): Promise<string> {
  // The file goes first, into your own folder, and the post then names it.
  const user = post.picture ? (await supabase.auth.getSession()).data.session?.user.id : undefined;
  const media = post.picture ? await sendMedia(user!, post.picture) : undefined;
  return need(
    await supabase.rpc('write_post', {
      p_body: post.body, p_client: post.client, p_parent: post.parent, p_quote: post.quote,
      p_options: post.poll?.options, p_hours: post.poll?.hours, p_media: media, p_community: post.community,
    }),
  ) as string;
}

/** A plain post written without a connection waits on the phone. */
export function useWritePost(meId: string | undefined) {
  const cache = useQueryClient();
  return useMutation({
    networkMode: 'always',
    mutationFn: async (post: NewPost) => {
      try {
        await send(post);
      } catch (error) {
        // A poll is not kept: its end time would be counted from when it is sent.
        if (!meId || post.parent || post.quote || post.poll || post.picture || post.community || !isOffline(error)) throw error;
        hold(meId, { client: post.client, body: post.body, at: new Date().toISOString() });
      }
    },
    onSuccess: () => refreshPosts(cache),
  });
}

/** Sends what waited. Each has its own id, so sending twice writes once. */
export function useSendWaiting(meId: string | undefined) {
  const cache = useQueryClient();
  return useCallback(async () => {
    const waiting = meId ? outbox(meId) : [];
    // Reading again with nothing sent would only start the next round of this.
    if (!meId || !waiting.length) return;
    for (const post of waiting) {
      try {
        await send(post);
      } catch (error) {
        // Only a refusal drops it. Anything else, a server fault too, is tried again later.
        if (!isRefused(error)) return;
      }
      sent(meId, post.client);
    }
    await refreshPosts(cache);
  }, [meId, cache]);
}

/** Every cached list that holds posts. */
const lists = ['feed', 'thread', 'saved', 'tag', 'search'];

/** Saving, voting and hiding. */
export function usePostKeeping(meId: string | undefined) {
  const cache = useQueryClient();
  const done = () => refreshPosts(cache);
  const save = useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      const table = supabase.from('bookmarks');
      const { error } = saved
        ? await table.upsert({ member_id: meId!, post_id: id }, { ignoreDuplicates: true })
        : await table.delete().eq('member_id', meId!).eq('post_id', id);
      if (error) throw error;
    },
    onSettled: done,
  });
  const vote = useMutation({
    mutationFn: async ({ option }: { id: string; option: number }) => {
      const { error } = await supabase.rpc('vote_poll', { p_option: option });
      if (error) throw error;
    },
    onMutate: ({ id, option }) => {
      for (const key of lists) {
        cache.setQueriesData({ queryKey: [key] }, (data: unknown) => patch(data, id, (post) => voted(post, option)));
      }
    },
    onSettled: done,
  });
  const hide = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => {
      const table = supabase.from('hidden_posts');
      const { error } = hidden
        ? await table.upsert({ member_id: meId!, post_id: id }, { ignoreDuplicates: true })
        : await table.delete().eq('member_id', meId!).eq('post_id', id);
      if (error) throw error;
    },
    onSuccess: done,
  });
  return { save, vote, hide };
}

export function usePostChanges() {
  const cache = useQueryClient();
  const done = () => refreshPosts(cache);

  const like = useMutation({
    mutationFn: async ({ id, emoji }: { id: string; emoji: string | null }) =>
      need(await supabase.rpc('toggle_like', { p_post: id, p_emoji: emoji ?? undefined })),
    // Shown at once, and read again if the server says no.
    onMutate: ({ id, emoji }) => {
      for (const key of lists) {
        cache.setQueriesData({ queryKey: [key] }, (data: unknown) => patch(data, id, (post) => liked(post, emoji)));
      }
    },
    onSettled: done,
  });

  const repost = useMutation({
    mutationFn: async (id: string) => need(await supabase.rpc('toggle_repost', { p_post: id })),
    onSuccess: done,
  });
  const edit = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: string }) => {
      const { error } = await supabase.rpc('edit_post', { p_post: id, p_body: body });
      if (error) throw error;
    },
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('delete_post', { p_post: id });
      if (error) throw error;
    },
    onSuccess: done,
  });
  const restore = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('restore_post', { p_post: id });
      if (error) throw error;
    },
    onSuccess: done,
  });
  return { like, repost, edit, remove, restore };
}
