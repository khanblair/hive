import { PostRemoved, PostRow, type Post } from './post-row';
import { MoreReplies } from './thread-list';
import type { Face } from '../../components/ui/avatar-stack';

export type FeedRowData = {
  key: string;
  post: Post;
  /** The first reply of a long thread, with how many more there are. */
  under?: { reply: Post | null; faces: Face[]; more: number };
};

export function FeedRow({ row }: { row: FeedRowData }) {
  const { post, under } = row;
  if (!under) return <PostRow post={post} />;
  return (
    <>
      <PostRow post={post} line />
      {under.reply ? <PostRow post={under.reply} thread line={under.more > 0} /> : <PostRemoved line />}
      {under.more > 0 ? <MoreReplies faces={under.faces} count={under.more} onPress={post.onOpen} /> : null}
    </>
  );
}
