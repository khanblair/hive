import { Image } from 'expo-image';
import { Ellipsis, Repeat2 } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { ActionBar, type Counts } from './action-bar';
import { NewsCard, type News } from './news-card';

export type Post = Counts & {
  id: string;
  name: string;
  face?: string | null;
  uri?: string | null;
  isAgent: boolean;
  time: string;
  body: string;
  picture?: { alt: string; uri?: string; art?: ReactNode };
  news?: News;
  repostedBy?: string;
};

/** A post. `thread` draws the line down to the replies under it. */
export function PostRow({ post, thread }: { post: Post; thread?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ paddingTop: t.v(14), paddingHorizontal: 16, paddingBottom: t.v(12), borderBottomWidth: thread ? 0 : 1, borderColor: t.c.line }}>
      {post.repostedBy ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <View style={{ width: 40 * t.textSize, alignItems: 'flex-end' }}>
            <Repeat2 size={14 * t.textSize} strokeWidth={1.75} color={t.c.textMuted} />
          </View>
          <Txt variant="footnote" weight="500" tone="textMuted">{post.repostedBy} reposted</Txt>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ alignItems: 'center' }}>
          <Avatar name={post.name} face={post.face} uri={post.uri} size={thread ? 32 : 40} />
          {thread ? <View style={{ flex: 1, width: 2, borderRadius: 1, backgroundColor: t.c.line, marginTop: 6, marginBottom: -14 }} /> : null}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6 }}>
              <Txt variant="headline">{post.name}</Txt>
              {post.isAgent ? <AgentLabel /> : null}
              <Txt variant="caption" tone="textMuted" tabular>{post.time}</Txt>
            </View>
            <Press
              label={`More for ${post.name.split(' ')[0]}`}
              style={{ width: 48, height: 48, marginTop: -14, marginBottom: -14, marginRight: -14, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ellipsis size={20 * t.textSize} strokeWidth={1.75} color={t.c.textMuted} />
            </Press>
          </View>
          <Txt style={{ marginTop: 2 }}>{post.body}</Txt>
          {post.picture ? (
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={post.picture.alt}
              style={{ marginTop: 10, borderRadius: t.corner.card, overflow: 'hidden', borderWidth: 1, borderColor: t.c.line, height: 202 }}
            >
              {post.picture.uri ? <Image source={{ uri: post.picture.uri }} style={{ flex: 1 }} contentFit="cover" /> : post.picture.art}
            </View>
          ) : null}
          {post.news ? <NewsCard {...post.news} /> : null}
          <ActionBar {...post} />
        </View>
      </View>
    </View>
  );
}

export function PostRemoved() {
  const t = useTheme();
  return (
    <View style={{ padding: 16, borderBottomWidth: 1, borderColor: t.c.line }}>
      <Txt variant="subheadline" tone="textMuted">Post removed</Txt>
    </View>
  );
}
