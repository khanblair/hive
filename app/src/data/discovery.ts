// Finding posts and people: search, tags, saved posts and who to follow.
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { feedSchema, nextPage, searchSchema, suggestionSchema, tagInfoSchema, trendSchema, type FeedItem } from './cards';
import { need } from './queries';
import { supabase } from './supabase';

const first: { before?: string; beforeId?: string } = {};

export function useSaved(on: boolean) {
  const query = useInfiniteQuery({
    queryKey: ['saved'],
    enabled: on,
    initialPageParam: first,
    getNextPageParam: (page: FeedItem[]) => nextPage(page),
    queryFn: async ({ pageParam }) =>
      feedSchema.parse(need(await supabase.rpc('saved_posts', { p_before: pageParam.before, p_before_id: pageParam.beforeId }))),
  });
  return { ...query, items: query.data?.pages.flat() };
}

export function useTagPosts(tag: string) {
  const query = useInfiniteQuery({
    queryKey: ['tag', tag],
    initialPageParam: first,
    getNextPageParam: (page: FeedItem[]) => nextPage(page),
    queryFn: async ({ pageParam }) =>
      feedSchema.parse(
        need(await supabase.rpc('tag_feed', { p_tag: tag, p_before: pageParam.before, p_before_id: pageParam.beforeId })),
      ),
  });
  return { ...query, items: query.data?.pages.flat() };
}

export function useTagInfo(tag: string) {
  return useQuery({
    queryKey: ['tag', tag, 'info'],
    queryFn: async () => tagInfoSchema.parse(need(await supabase.rpc('tag_info', { p_tag: tag }))),
  });
}

export function useTrending() {
  return useQuery({
    queryKey: ['trending'],
    queryFn: async () => trendSchema.parse(need(await supabase.rpc('trending'))),
  });
}

export function useSearch(query: string) {
  const wanted = query.trim();
  return useQuery({
    queryKey: ['search', wanted],
    enabled: wanted.length >= 2,
    queryFn: async () => searchSchema.parse(need(await supabase.rpc('search', { p_query: wanted }))),
  });
}

export function useSuggested() {
  return useQuery({
    queryKey: ['suggested'],
    queryFn: async () => suggestionSchema.parse(need(await supabase.rpc('suggested_agents'))),
  });
}
