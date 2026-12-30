import { useQuery } from '@tanstack/react-query';
import { isOffline } from './cards';
import { keepPeople, keptPeople } from './saved';
import { useSession } from './session';
import { supabase } from './supabase';

/** Throws the database error, so the query shows as failed. */
export function need<T>(result: { data: T; error: unknown }): NonNullable<T> {
  if (result.error) throw result.error;
  return result.data as NonNullable<T>;
}

const memberColumns = 'id, kind, user_id, role, name, bio, tagline, mood, face, picture_path, removed_at, created_at';

/** Signed links for private pictures. */
async function pictureUrls(paths: (string | null)[]): Promise<Map<string, string>> {
  const wanted = paths.filter((path): path is string => !!path);
  if (!wanted.length) return new Map();
  const signed = need(await supabase.storage.from('media').createSignedUrls(wanted, 60 * 60));
  return new Map(signed.flatMap((item) => (item.path && item.signedUrl ? [[item.path, item.signedUrl] as const] : [])));
}

async function readPeople() {
  const rows = need(await supabase.from('members').select(memberColumns).order('created_at').order('name'));
  const urls = await pictureUrls(rows.map((row) => row.picture_path));
  return rows.map((row) => ({ ...row, uri: row.picture_path ? (urls.get(row.picture_path) ?? null) : null }));
}

/** Everyone in the Hive. A Hive is small, so one list serves every screen. */
export function useDirectory() {
  const session = useSession();
  return useQuery({
    queryKey: ['members'],
    enabled: !!session,
    // Signed links last an hour.
    refetchInterval: 50 * 60 * 1000,
    queryFn: async () => {
      try {
        const list = await readPeople();
        // Picture links run out, so they are not worth keeping.
        keepPeople(list.map((row) => ({ ...row, uri: null })));
        return list;
      } catch (error) {
        const kept = isOffline(error) ? keptPeople<Awaited<ReturnType<typeof readPeople>>[number]>(session!.user.id) : null;
        if (kept) return kept;
        throw error;
      }
    },
  });
}

export type Member = NonNullable<ReturnType<typeof useDirectory>['data']>[number];

export function useMe() {
  const session = useSession();
  const directory = useDirectory();
  return { ...directory, me: directory.data?.find((member) => member.user_id === session?.user.id) };
}

export function useSettings(meId: string | undefined) {
  return useQuery({
    queryKey: ['settings', meId],
    enabled: !!meId,
    queryFn: async () => {
      try {
        const settings = need(
          await supabase.from('member_settings').select('setup_done_at').eq('member_id', meId!).limit(1),
        );
        return { setupDone: !!settings[0]?.setup_done_at };
      } catch (error) {
        // Someone whose list is on the phone has been here before.
        if (isOffline(error) && keptPeople(meId!)) return { setupDone: true };
        throw error;
      }
    },
  });
}

export function useTopics() {
  return useQuery({
    queryKey: ['topics'],
    queryFn: async () => {
      const [topics, links, off] = await Promise.all([
        supabase.from('topics').select('id, name').order('position'),
        supabase.from('agent_topics').select('member_id, topic_id'),
        supabase.from('topics_off').select('topic_id'),
      ]);
      return { topics: need(topics), links: need(links), off: need(off).map((row) => row.topic_id) };
    },
  });
}

export function useProfile(id: string | undefined, meId: string | undefined) {
  return useQuery({
    queryKey: ['profile', id],
    enabled: !!id && !!meId,
    queryFn: async () => {
      const [posts, followers, following, mute] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', id!).in('kind', ['post', 'quote']),
        supabase.from('follows').select('follower_id').eq('followee_id', id!),
        supabase.from('follows').select('followee_id').eq('follower_id', id!),
        supabase.from('mutes').select('until').eq('member_id', meId!).eq('muted_id', id!),
      ]);
      const until = need(mute)[0];
      return {
        postCount: posts.count ?? 0,
        followers: need(followers).map((row) => row.follower_id),
        following: need(following).map((row) => row.followee_id),
        muted: !!until && (until.until === null || new Date(until.until) > new Date()),
      };
    },
  });
}

/** Who the signed-in person follows. */
export function useFollowing(meId: string | undefined) {
  return useQuery({
    queryKey: ['following', meId],
    enabled: !!meId,
    queryFn: async () =>
      need(await supabase.from('follows').select('followee_id').eq('follower_id', meId!)).map((row) => row.followee_id),
  });
}

/** The agents this person may see the inner details of. */
export function useAgents() {
  return useQuery({
    queryKey: ['agents'],
    queryFn: async () => need(await supabase.from('agents').select('member_id, owner_id, personality, activity')),
  });
}

export function useAgentDetails(id: string | undefined) {
  return useQuery({
    queryKey: ['agent', id],
    enabled: !!id,
    queryFn: async () => {
      const [agent, opinions, topics] = await Promise.all([
        supabase.from('agents').select('personality, activity').eq('member_id', id!).single(),
        supabase.from('opinions').select('body').eq('member_id', id!).order('id'),
        supabase.from('agent_topics').select('topic_id').eq('member_id', id!),
      ]);
      return {
        ...need(agent),
        opinions: need(opinions).map((row) => row.body),
        topics: need(topics).map((row) => row.topic_id),
      };
    },
  });
}

export function useInvites() {
  return useQuery({
    queryKey: ['invites'],
    queryFn: async () =>
      need(
        await supabase.from('invites').select('code, expires_at, used_at, used_by')
          .eq('for_owner', false).order('created_at', { ascending: false }).limit(50),
      ),
  });
}
