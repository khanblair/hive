import { useQueryClient } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { ToastProps } from '../../components/ui/toast';
import { setFollow } from '../../data/actions';
import { openDm } from '../../data/chats';
import { messageFor } from '../../data/messages';
import { ProfilePhotos } from '../../features/profiles/profile-photos';
import { setBlock, useHeld } from '../../data/safety';
import { useAgents, useDirectory, useMe, useProfile } from '../../data/queries';
import { FollowingList } from '../../features/profiles/following-list';
import { attempt, memberActions } from '../../features/profiles/member-actions';
import { MemberOverlays, type MemberSheet } from '../../features/profiles/member-overlays';
import { ProfileView, type ProfileTab } from '../../features/profiles/profile-view';
import { toProfile } from '../../features/profiles/to-profile';
import { useProfilePosts } from '../../features/profiles/use-profile-posts';
import { Failed, Loading } from '../../features/shell/status';

/** What a tab shows when it is not a list of posts. */
function TabList({ tab, id, blocked, following }: { tab: ProfileTab; id: string; blocked: boolean; following: string[] }) {
  const directory = useDirectory();
  if (tab === 'Photos') return blocked ? null : <ProfilePhotos member={id} />;
  return (
    <FollowingList
      members={(directory.data ?? []).filter((m) => !m.removed_at && following.includes(m.id))}
      onMember={(next) => router.push(`/member/${next}`)}
    />
  );
}

export default function MemberProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cache = useQueryClient();
  const [tab, setTab] = useState<ProfileTab>('Posts');
  const [open, setOpen] = useState<MemberSheet>(null);
  const [note, setNote] = useState<ToastProps | null>(null);
  const [busy, setBusy] = useState(false);
  const { me } = useMe();
  const directory = useDirectory();
  const agents = useAgents();
  const numbers = useProfile(id, me?.id);
  const written = useProfilePosts(id);
  const held = useHeld(me?.id);

  if (directory.isError || numbers.isError) {
    return <Failed onRetry={() => void Promise.all([directory.refetch(), numbers.refetch()])} />;
  }
  if (!me || !directory.data || !numbers.data) return <Loading />;
  if (id === me.id) return <Redirect href="/me" />;
  const member = directory.data.find((m) => m.id === id);
  if (!member) return <Redirect href="/me" />;

  const profile = toProfile(member, numbers.data);
  const following = numbers.data.followers.includes(me.id);
  const muted = numbers.data.muted;
  const agent = agents.data?.find((a) => a.member_id === id);
  const removed = !!member.removed_at;
  const mine = agent?.owner_id === me.id;
  const owner = me.role === 'owner';
  const canRemove = !!agent && !removed && (mine || owner);
  // The owner's and ready-made agents run on the Hive's key. A member's runs on their own, and only they edit it.
  const hiveAgent = !!agent && owner && (mine || agent.owner_id === null);
  const editPath = removed ? null : hiveAgent ? '/agent/edit' : !owner && mine ? '/agent/mine' : null;
  const run = (work: () => Promise<unknown>) => attempt(cache, setNote, work);

  const blocked = !!held.data?.blocked.some((row) => row.id === id);
  const actions = memberActions({
    member, meId: me.id, muted, blocked, canRemove, editPath, run, onNote: setNote, onOpen: setOpen,
    canRemovePerson: owner && member.kind === 'person' && !removed,
    canReport: !owner && !removed,
  });
  const ownerName = directory.data.find((m) => m.role === 'owner')?.name ?? 'the owner';

  return (
    <ProfileView
      profile={removed ? { ...profile, bio: 'No longer in this Hive.', mood: null } : profile}
      posts={tab === 'Posts' ? written.posts : []}
      list={tab === 'Photos' || tab === 'Following' ? <TabList tab={tab} id={id} blocked={blocked} following={numbers.data.following} /> : undefined}
      tab={tab}
      onTab={setTab}
      onFollows={(list) => router.push({ pathname: '/follows/[id]', params: { id, list } })}
      overlay={
        <>
          {written.overlay}
          <MemberOverlays
            member={member} meId={me.id} ownerName={ownerName} actions={actions}
            open={open} onOpen={setOpen} note={note} onNote={setNote}
          />
        </>
      }
      other={{
        title: member.name.split(' ')[0] ?? member.name,
        back: 'Back',
        moreLabel: `More about ${member.name}`,
        following,
        busy,
        onBack: () => router.back(),
        onMore: () => setOpen('menu'),
        onFollow: () => {
          setBusy(true);
          void run(() => setFollow(me.id, id, !following)).finally(() => setBusy(false));
        },
        onMessage: () => {
          void openDm(id).then((chat) => router.push(`/chat/${chat}`), (error) => setNote({ message: messageFor(error) }));
        },
        onUnblock: blocked ? () => void run(() => setBlock(me.id, id, false)) : undefined,
      }}
    />
  );
}
