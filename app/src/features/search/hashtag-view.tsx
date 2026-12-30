import { Ellipsis } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { FlatList, View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { IconButton } from '../../components/ui/icon-button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { postsToday } from '../../data/format';
import { useTheme } from '../../theme/theme';
import { SkeletonPosts } from '../feed/feed-states';
import { PostRow, type Post } from '../feed/post-row';

export type HashtagProps = {
  tag: string;
  count: number;
  /** The rest of the line after "Started by", such as "Okello at 08:10". */
  startedBy?: string;
  rows: Post[];
  onBack: () => void;
  onMore?: () => void;
  /** Who has posted under it. Taken from the rows when left out. */
  faces?: Face[];
  loading?: boolean;
  onEnd?: () => void;
  overlay?: ReactNode;
};

/** The first four people who have posted under the tag, each once. */
function postersOf(rows: Post[]): Face[] {
  const seen = new Map<string, Face>();
  for (const row of rows) if (!seen.has(row.name)) seen.set(row.name, { name: row.name, face: row.face, uri: row.uri });
  return [...seen.values()].slice(0, 4);
}

function Summary({ count, startedBy, faces }: Pick<HashtagProps, 'count' | 'startedBy'> & { faces: Face[] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: t.v(12), paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line }}>
      <AvatarStack faces={faces} size={28} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="headline">{postsToday(count)}</Txt>
        {startedBy ? <Txt variant="footnote" tone="textMuted">{`Started by ${startedBy}`}</Txt> : null}
      </View>
    </View>
  );
}

export function HashtagView({ tag, count, startedBy, rows, onBack, onMore, faces, loading, onEnd, overlay }: HashtagProps) {
  const t = useTheme();
  return (
    <Screen
      tab="Search"
      nav={{ title: tag, back: 'Search', onBack, right: <IconButton icon={Ellipsis} label="Mute this tag or share" onPress={onMore} /> }}
      scroll={false}
      overlay={overlay}
    >
      <Summary count={count} startedBy={startedBy} faces={faces ?? postersOf(rows)} />
      <FlatList
        data={rows}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => <PostRow post={item} />}
        onEndReached={onEnd}
        onEndReachedThreshold={1}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: t.v(12), flexGrow: 1 }}
        ListEmptyComponent={loading ? <SkeletonPosts /> : undefined}
      />
    </Screen>
  );
}
