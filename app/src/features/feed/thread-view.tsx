import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';
import { PostRemoved, PostRow, type Post } from './post-row';
import { ReplyBar, type ReplyProps } from './reply-bar';
import { NoReplies, ReplyLoading } from './thread-list';

export type Reply = { key: string; depth: number; post: Post | null };

type Props = {
  title?: string;
  onBack: () => void;
  /** The head post. Null while loading. */
  head: ReactNode;
  replies: Reply[] | null;
  reply?: ReplyProps;
  /** Who to tag, shown over the reply box. */
  mentions?: ReactNode;
  overlay?: ReactNode;
  /** For the design board: how far up the thread is scrolled. */
  lift?: number;
};

/** A reply sits under the one it answers. Past two steps in, they stop moving right. */
const inset = (depth: number) => Math.min(depth - 1, 2) * 28;

function Replies({ replies }: { replies: Reply[] }) {
  const t = useTheme();
  return replies.map((item, i) => {
    // A rule only between one answer to the post and the next.
    const open = replies[i + 1] !== undefined && replies[i + 1].depth > 1;
    const row = item.post ? <PostRow post={item.post} small open={open} /> : <PostRemoved line={open} />;
    if (item.depth === 1) return <View key={item.key}>{row}</View>;
    return (
      <View key={item.key} style={{ borderBottomWidth: open ? 0 : 1, borderColor: t.c.line }}>
        <View style={{ marginLeft: inset(item.depth), borderLeftWidth: 2, borderColor: t.c.line }}>
          {item.post ? <PostRow post={item.post} small open /> : <PostRemoved line />}
        </View>
      </View>
    );
  });
}

export function ThreadView({ title = 'Thread', onBack, head, replies, reply, mentions, overlay, lift }: Props) {
  return (
    <Screen
      nav={{ title, back: 'Hive', onBack }}
      footer={
        reply ? (
          <View style={{ gap: 8, marginTop: -2 }}>
            {mentions}
            <ReplyBar {...reply} />
          </View>
        ) : undefined
      }
      overlay={overlay}
    >
      <View style={{ marginTop: lift ? -lift : 0 }}>
        {head}
        {replies === null ? (
          <View style={{ padding: 16 }}><ReplyLoading /></View>
        ) : replies.length ? (
          <Replies replies={replies} />
        ) : (
          <View style={{ padding: 16 }}><NoReplies /></View>
        )}
      </View>
    </Screen>
  );
}
