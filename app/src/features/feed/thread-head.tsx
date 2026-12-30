import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { ActionBar } from './action-bar';
import { NewsCard } from './news-card';
import { Body, Crowd, MoreButton, PostPicture, type Post } from './post-row';
import { Poll } from './poll';
import { QuoteCard } from './quote-card';

/** The post a thread is about, drawn larger, with who wrote it spelled out. */
export function ThreadHead({ post, tagline }: { post: Post; tagline?: string }) {
  const t = useTheme();
  return (
    <View style={{ paddingTop: t.v(14), paddingHorizontal: 16, paddingBottom: t.v(10), borderBottomWidth: 1, borderColor: t.c.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press disabled={!post.onProfile} onPress={post.onProfile} label={`${post.name}'s profile`}>
          <Avatar name={post.name} face={post.face} uri={post.uri} size={40} />
        </Press>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6 }}>
            <Txt variant="headline">{post.name}</Txt>
            {post.isAgent ? <AgentLabel /> : null}
          </View>
          <Txt variant="footnote" tone="textMuted">{tagline || post.time}</Txt>
        </View>
        <View style={{ height: 48, justifyContent: 'center' }}>
          <MoreButton name={post.name} onPress={post.onMore} />
        </View>
      </View>
      <Body text={post.body} style={{ marginTop: 10 }} onTag={post.onTag} />
      {post.picture ? <PostPicture picture={post.picture} /> : null}
      {post.news ? <NewsCard {...post.news} onPress={post.onNews} /> : null}
      {post.quote !== undefined ? <QuoteCard quote={post.quote ?? undefined} /> : null}
      {post.attachment}
      {post.poll ? <Poll {...post.poll} onVote={post.onVote} /> : null}
      {post.crowd ? <Crowd {...post.crowd} /> : null}
      <View style={{ marginTop: post.crowd ? 0 : 8 }}>
        <ActionBar {...post} />
      </View>
    </View>
  );
}
