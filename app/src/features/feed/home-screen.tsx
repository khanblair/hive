// Home with real posts: what to show while loading, empty, offline or waiting.
import { useEffect, useState } from 'react';
import { isOffline, type FeedItem } from '../../data/cards';
import { useFeed, useSendWaiting, useWaitingPosts, type Tab } from '../../data/feed';
import { since } from '../../data/format';
import { useSaved } from '../../data/saved';
import { Button } from '../../components/ui/button';
import { Nothing, OfflineBanner, SkeletonPosts, Warming } from './feed-states';
import { HomeView, type HomeProps, type TabName } from './home-view';
import { StoriesStrip } from '../stories/stories-strip';
import { PostRow } from './post-row';
import { toRows } from './rows';
import { useScheduleBanner } from './use-schedule-banner';
import { useUpdateOffer } from '../updates/use-update-offer';
import { facesOf } from './to-post';
import { usePostActions } from './use-post-actions';
import { useWho } from './use-who';

const keys: Record<TabName, Tab> = { 'For you': 'for_you', Following: 'following', 'Most talked about': 'talked' };
const quiet: Record<TabName, string> = {
  'For you': '',
  Following: 'Nobody you follow has posted yet.',
  'Most talked about': 'Nothing is being talked about yet.',
};

type Props = Pick<HomeProps, 'tab' | 'onTab' | 'onCompose'>;

/** The posts to draw: the server's, or the saved ones when it cannot be reached. */
function usePosts(tab: TabName) {
  const { me, who, members } = useWho();
  const feed = useFeed(keys[tab], me?.id);
  const saved = useSaved(me?.id);
  const send = useSendWaiting(me?.id);
  const offline = feed.isError && isOffline(feed.error);
  const items: FeedItem[] | undefined = offline && tab === 'For you' ? saved?.feed : feed.items;

  const fetched = feed.dataUpdatedAt;
  useEffect(() => {
    if (fetched) void send();
  }, [fetched, send]);

  return { me, who, members, feed, saved, offline, items };
}

function stateOf(tab: TabName, data: ReturnType<typeof usePosts>, onCompose: () => void) {
  const { feed, items, members, who, offline } = data;
  if (items?.length) return undefined;
  if (feed.isPending && !offline) return <SkeletonPosts />;
  if (feed.isError && !offline) return <Button label="Try again" variant="tinted" onPress={() => void feed.refetch()} style={{ alignSelf: 'center', marginTop: 32 }} />;
  if (offline) return <Nothing line="No saved posts for this tab." />;
  if (tab !== 'For you') return <Nothing line={quiet[tab]} />;
  const agents = members.filter((m) => m.kind === 'agent' && !m.removed_at).slice(0, 8);
  return <Warming faces={facesOf(who, agents.map((m) => m.id))} onWrite={onCompose} />;
}

export function HomeScreen({ tab, onTab, onCompose }: Props) {
  const data = usePosts(tab);
  const { me, who, feed, saved, offline, items } = data;
  const actions = usePostActions(me?.id, who);
  // The spinner is for a pull. Reading again by itself stays quiet.
  const [pulled, setPulled] = useState(false);
  const waiting = useWaitingPosts(tab === 'For you' && !offline ? feed.items?.[0]?.at : undefined);
  const outbox = saved?.outbox ?? [];

  const notice = useScheduleBanner();
  const offer = useUpdateOffer();
  const banner =
    offline || outbox.length || notice ? (
      <>
        {offline ? null : notice}
        {offline ? <OfflineBanner savedAt={since(saved?.at ?? new Date().toISOString())} onRetry={() => void feed.refetch()} /> : null}
        {me
          ? outbox.map((post) => (
              <PostRow
                key={post.client}
                post={{
                  id: post.client, name: me.name, face: me.face, uri: me.uri, isAgent: false, time: 'Now', body: post.body,
                  replies: 0, reposts: 0, likes: 0, pending: 'Posts when you are back online',
                }}
              />
            ))
          : null}
      </>
    ) : undefined;

  const fresh = waiting.data?.count ? waiting.data : undefined;

  return (
    <HomeView
      tab={tab}
      onTab={onTab}
      onCompose={onCompose}
      rows={toRows(items ?? [], who, actions.bind)}
      stories={offline ? undefined : <StoriesStrip />}
      banner={banner}
      state={stateOf(tab, data, onCompose)}
      pill={fresh ? { count: fresh.count, faces: facesOf(who, fresh.authors), onPress: () => void feed.refetch() } : undefined}
      overlay={
        <>
          {actions.overlay}
          {offer}
        </>
      }
      onEnd={() => {
        if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage();
      }}
      onRefresh={() => {
        setPulled(true);
        void feed.refetch().finally(() => setPulled(false));
      }}
      refreshing={pulled}
    />
  );
}
