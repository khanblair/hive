import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useCommunity, useCommunityActions } from '../../data/communities';
import { clock, weekdays } from '../../data/format';
import { messageFor } from '../../data/messages';
import { CommunityView } from '../../features/communities/community-view';
import { NewEventSheet } from '../../features/communities/new-sheets';
import { toRows } from '../../features/feed/rows';
import { member } from '../../features/feed/to-post';
import { usePostActions } from '../../features/feed/use-post-actions';
import { useWho } from '../../features/feed/use-who';
import { MediaFill } from '../../features/media/picture';
import { Failed, Loading } from '../../features/shell/status';

export default function Community() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, who } = useWho();
  const found = useCommunity(id);
  const actions = useCommunityActions();
  const posts = usePostActions(me?.id, who);
  const [planning, setPlanning] = useState(false);
  const data = found.data;

  if (found.isError && !data) return <Failed onRetry={() => void found.refetch()} />;
  if (!data || !me) return <Loading />;

  return (
    <CommunityView
      name={data.name}
      about={data.about}
      members={data.members}
      startedBy={data.created_by ? member(who, data.created_by).name.split(' ')[0] : undefined}
      joined={data.joined}
      banner={data.banner ? <MediaFill media={{ library: data.banner, path: null }} /> : undefined}
      back="Search"
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/search'))}
      onJoin={() => actions.join.mutate({ id, joined: !data.joined })}
      onWrite={data.joined ? () => router.push({ pathname: '/compose', params: { community: id } }) : undefined}
      onNewEvent={data.joined ? () => setPlanning(true) : undefined}
      events={data.events.map((event) => {
        const starts = new Date(event.starts_at);
        return {
          id: event.id,
          title: event.title,
          weekday: weekdays[starts.getDay()]!.slice(0, 3).toUpperCase(),
          date: starts.getDate(),
          when: `${clock(event.starts_at)}, ${event.going.length} going`,
        };
      })}
      onEvent={(event) => router.push(`/event/${event}`)}
      posts={toRows(data.posts, who, posts.bind)}
      overlay={
        <>
          {posts.overlay}
          {planning ? (
            <NewEventSheet
              busy={actions.plan.isPending}
              error={actions.plan.isError ? messageFor(actions.plan.error) : null}
              onClose={() => setPlanning(false)}
              onCreate={(event) => actions.plan.mutate({ community: id, ...event }, {
                onSuccess: (made) => { setPlanning(false); router.push(`/event/${made}`); },
              })}
            />
          ) : null}
        </>
      }
    />
  );
}
