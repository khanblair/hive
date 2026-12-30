// Stories: gone after a day.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { openDm, outgoing, sendMessage } from './chats';
import { sendMedia, type Attach } from './media';
import { need } from './queries';
import { useSession } from './session';
import { storiesSchema, storyRowSchema, viewersSchema } from './social-cards';
import { supabase } from './supabase';

export function useStoryRow(enabled = true) {
  return useQuery({
    queryKey: ['stories'],
    enabled,
    refetchInterval: 60_000,
    queryFn: async () => storyRowSchema.parse(need(await supabase.rpc('stories_row'))),
  });
}

export function useStories(member: string | undefined) {
  return useQuery({
    queryKey: ['stories', member],
    enabled: !!member,
    queryFn: async () => storiesSchema.parse(need(await supabase.rpc('member_stories', { p_member: member! }))),
  });
}

export function useViewers(story: string | undefined) {
  return useQuery({
    queryKey: ['viewers', story],
    enabled: !!story,
    refetchInterval: 30_000,
    queryFn: async () => viewersSchema.parse(need(await supabase.rpc('story_viewers', { p_story: story! }))),
  });
}

export function useStoryActions() {
  const cache = useQueryClient();
  const session = useSession();
  const again = () => cache.invalidateQueries({ queryKey: ['stories'] });
  const add = useMutation({
    mutationFn: async ({ body, client, attach }: { body: string; client: string; attach?: Attach }) => {
      const media = attach ? await sendMedia(session!.user.id, attach) : undefined;
      return need(await supabase.rpc('add_story', { p_body: body, p_client: client, p_media: media }));
    },
    onSuccess: again,
  });
  const view = useMutation({
    mutationFn: async (story: string) => need(await supabase.rpc('view_story', { p_story: story })),
    onSuccess: again,
  });
  const react = useMutation({
    mutationFn: async ({ story, emoji }: { story: string; emoji: string }) =>
      need(await supabase.rpc('react_story', { p_story: story, p_emoji: emoji })),
    onSuccess: again,
  });
  const remove = useMutation({
    mutationFn: async (story: string) =>
      need(await supabase.rpc('delete_story', { p_story: story })),
    onSuccess: again,
  });
  /** A reply to a story is a message to its author. */
  const reply = useMutation({
    mutationFn: async ({ author, story, body }: { author: string; story: string; body: string }) => {
      const chat = await openDm(author);
      await sendMessage(session!.user.id, chat, outgoing({ body, story }));
      return chat;
    },
  });
  return { add, view, react, remove, reply };
}
