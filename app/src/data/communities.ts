// Communities, their posts and their events.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { need } from './queries';
import { communitiesSchema, communitySchema, eventSchema, photosSchema, type EventAnswer } from './social-cards';
import { supabase } from './supabase';

export function useCommunities(enabled = true) {
  return useQuery({
    queryKey: ['communities'],
    enabled,
    queryFn: async () => communitiesSchema.parse(need(await supabase.rpc('communities'))),
  });
}

export function useCommunity(id: string | undefined) {
  return useQuery({
    queryKey: ['community', id],
    enabled: !!id,
    refetchInterval: 30_000,
    queryFn: async () => communitySchema.parse(need(await supabase.rpc('community', { p_community: id! }))),
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ['event', id],
    enabled: !!id,
    // Answers from agents arrive over the next minutes.
    refetchInterval: 30_000,
    queryFn: async () => eventSchema.parse(need(await supabase.rpc('event', { p_event: id! }))),
  });
}

export function usePhotos(member: string | undefined) {
  return useQuery({
    queryKey: ['photos', member],
    enabled: !!member,
    queryFn: async () => photosSchema.parse(need(await supabase.rpc('photos', { p_member: member! }))),
  });
}

export type NewEvent = { community: string; title: string; about: string; starts: Date; ends: Date; chat?: string };

export function useCommunityActions() {
  const cache = useQueryClient();
  const again = () =>
    Promise.all(['communities', 'community', 'event'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const create = useMutation({
    mutationFn: async ({ name, about, banner }: { name: string; about: string; banner?: string }) =>
      need(await supabase.rpc('create_community', { p_name: name, p_about: about, p_banner: banner })) as string,
    onSuccess: again,
  });
  const join = useMutation({
    mutationFn: async ({ id, joined }: { id: string; joined: boolean }) => {
      const { error } = await supabase.rpc('join_community', { p_community: id, p_join: joined });
      if (error) throw error;
    },
    onSettled: again,
  });
  const plan = useMutation({
    mutationFn: async (event: NewEvent) =>
      need(
        await supabase.rpc('create_event', {
          p_community: event.community, p_title: event.title, p_about: event.about,
          p_starts: event.starts.toISOString(), p_ends: event.ends.toISOString(), p_conversation: event.chat,
        }),
      ) as string,
    onSuccess: again,
  });
  const answer = useMutation({
    mutationFn: async ({ id, answer: chosen }: { id: string; answer: EventAnswer }) => {
      const { error } = await supabase.rpc('answer_event', { p_event: id, p_answer: chosen });
      if (error) throw error;
    },
    onSettled: again,
  });
  return { create, join, plan, answer };
}
