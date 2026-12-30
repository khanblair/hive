import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { useDirectory, useMe, useProfile } from '../../data/queries';
import { FollowingList } from '../../features/profiles/following-list';
import { ProfileView, type ProfileTab } from '../../features/profiles/profile-view';
import { toProfile } from '../../features/profiles/to-profile';
import { ProfilePhotos } from '../../features/profiles/profile-photos';
import { useProfilePosts } from '../../features/profiles/use-profile-posts';
import { Failed, Loading } from '../../features/shell/status';

export default function Me() {
  const [tab, setTab] = useState<ProfileTab>('Posts');
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const { me } = useMe();
  const directory = useDirectory();
  const numbers = useProfile(me?.id, me?.id);
  const written = useProfilePosts(me?.id);

  if (directory.isError || numbers.isError) {
    return <Failed onRetry={() => void Promise.all([directory.refetch(), numbers.refetch()])} />;
  }
  if (!me || !numbers.data) return <Loading />;

  const profile = toProfile(me, numbers.data);
  return (
    <ProfileView
      profile={profile}
      posts={tab === 'Posts' ? written.posts : []}
      list={
        tab === 'Photos' ? (
          <ProfilePhotos member={me.id} />
        ) : tab === 'Following' ? (
          <FollowingList
            members={(directory.data ?? []).filter((m) => !m.removed_at && numbers.data.following.includes(m.id))}
            onMember={(id) => router.push(`/member/${id}`)}
          />
        ) : undefined
      }
      overlay={
        <>
          {written.overlay}
          {note ? <Toast message={note} onDone={done} /> : null}
        </>
      }
      tab={tab}
      onTab={setTab}
      onFollows={(list) => router.push({ pathname: '/follows/[id]', params: { id: me.id, list } })}
      own={{
        onSaved: () => router.push('/saved'),
        onSettings: () => router.push('/settings'),
        onEdit: () => router.push('/edit-profile'),
        onAgents: () => router.push('/my-agents'),
      }}
    />
  );
}
