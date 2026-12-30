import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTagInfo, useTagPosts } from '../../data/discovery';
import { TagMenu } from '../../features/search/tag-menu';
import { HashtagView } from '../../features/search/hashtag-view';
import { toRows } from '../../features/feed/rows';
import { member } from '../../features/feed/to-post';
import { usePostActions } from '../../features/feed/use-post-actions';
import { useWho } from '../../features/feed/use-who';
import { Failed } from '../../features/shell/status';

const clock = (iso: string) => {
  const then = new Date(iso);
  return `${String(then.getHours()).padStart(2, '0')}:${String(then.getMinutes()).padStart(2, '0')}`;
};

export default function Hashtag() {
  const { tag } = useLocalSearchParams<{ tag: string }>();
  const { me, who } = useWho();
  const posts = useTagPosts(tag);
  const info = useTagInfo(tag);
  const actions = usePostActions(me?.id, who);
  const [menu, setMenu] = useState(false);
  if (posts.isError || info.isError) return <Failed onRetry={() => void Promise.all([posts.refetch(), info.refetch()])} />;
  const first = info.data?.started_by && info.data.started_at
    ? `${member(who, info.data.started_by).name} at ${clock(info.data.started_at)}`
    : undefined;
  return (
    <HashtagView
      tag={`#${info.data?.shown ?? tag}`}
      count={info.data?.posts ?? 0}
      startedBy={first}
      rows={toRows(posts.items ?? [], who, actions.bind).map((row) => row.post)}
      loading={posts.isPending}
      onBack={() => router.back()}
      onEnd={() => {
        if (posts.hasNextPage && !posts.isFetchingNextPage) void posts.fetchNextPage();
      }}
      onMore={() => setMenu(true)}
      overlay={
        <>
          {actions.overlay}
          {me ? <TagMenu meId={me.id} tag={info.data?.shown ?? tag} open={menu} onClose={() => setMenu(false)} /> : null}
        </>
      }
    />
  );
}
