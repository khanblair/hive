import { useFeed } from '../../data/feed';
import { toRows } from '../feed/rows';
import { usePostActions } from '../feed/use-post-actions';
import { useWho } from '../feed/use-who';

/** A member's posts, quotes and reposts, newest first. */
export function useProfilePosts(id: string | undefined) {
  const { me, who } = useWho();
  const feed = useFeed('profile', me?.id, id);
  const actions = usePostActions(me?.id, who);
  return { posts: toRows(feed.items ?? [], who, actions.bind).map((row) => row.post), overlay: actions.overlay };
}
