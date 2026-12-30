import type { ReactNode } from 'react';
import { FlatList } from 'react-native';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';
import { Nothing, SkeletonPosts } from './feed-states';
import { PostRow, type Post } from './post-row';

export type SavedProps = {
  rows: Post[];
  onBack: () => void;
  loading?: boolean;
  onEnd?: () => void;
  overlay?: ReactNode;
};

export function SavedView({ rows, onBack, loading, onEnd, overlay }: SavedProps) {
  const t = useTheme();
  const empty = loading ? <SkeletonPosts /> : <Nothing line="Nothing saved yet" />;
  return (
    <Screen tab="Me" nav={{ title: 'Saved', back: 'Me', onBack }} scroll={false} overlay={overlay}>
      <FlatList
        data={rows}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => <PostRow post={item} />}
        onEndReached={onEnd}
        onEndReachedThreshold={1}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: t.v(12), flexGrow: 1 }}
        ListEmptyComponent={empty}
      />
    </Screen>
  );
}
