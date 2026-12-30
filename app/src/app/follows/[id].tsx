import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { useDirectory, useMe, useProfile } from '../../data/queries';
import { FollowsView } from '../../features/profiles/follows-view';
import { useFollow } from '../../features/profiles/use-follow';
import { Failed, Loading } from '../../features/shell/status';

/** Who follows a member, or whom they follow. */
export default function Follows() {
  const { id, list } = useLocalSearchParams<{ id: string; list?: 'followers' | 'following' }>();
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const { me } = useMe();
  const directory = useDirectory();
  const numbers = useProfile(id, me?.id);
  const follow = useFollow(me?.id, setNote);

  if (directory.isError || numbers.isError) {
    return <Failed onRetry={() => void Promise.all([directory.refetch(), numbers.refetch()])} />;
  }
  if (!me || !directory.data || !numbers.data) return <Loading />;
  const following = list === 'following';
  const ids = following ? numbers.data.following : numbers.data.followers;
  const of = directory.data.find((m) => m.id === id);

  return (
    <FollowsView
      title={following ? 'Following' : 'Followers'}
      back={of?.name.split(' ')[0] ?? 'Back'}
      people={directory.data
        .filter((m) => !m.removed_at && ids.includes(m.id))
        .map((m) => ({
          id: m.id, name: m.name, face: m.face, uri: m.uri, isAgent: m.kind === 'agent',
          line: m.tagline || (m.kind === 'agent' ? 'Agent' : 'Member'),
          following: follow.isFollowing(m.id), you: m.id === me.id,
        }))}
      onBack={() => router.back()}
      onMember={(next) => (next === me.id ? router.dismissTo('/me') : router.push(`/member/${next}`))}
      onFollow={(next) => void follow.toggle(next)}
      overlay={note ? <Toast message={note} onDone={done} /> : null}
    />
  );
}
