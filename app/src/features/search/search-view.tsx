import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AvatarStack } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { PickRow, type Pick as ChatPick } from '../chats/pick-row';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Segmented } from '../../components/ui/segmented';
import { Txt } from '../../components/ui/text';
import { postsToday } from '../../data/format';
import { useTheme } from '../../theme/theme';
import { SkeletonPosts } from '../feed/feed-states';
import { PostRow, type Post } from '../feed/post-row';
import { SuggestedList, type Suggestion } from '../profiles/suggested-list';
import { SearchBar } from './search-bar';
import type { Trend } from './trend-list';

export const searchTabs = ['Posts', 'Members', 'Chats'] as const;
export type SearchTab = (typeof searchTabs)[number];

export type SearchResults = { posts: Post[]; members: Suggestion[]; chats?: ChatPick[] };

/** A community to open or join. */
export type Community = { id: string; name: string; members: number; art?: ReactNode; joined?: boolean };

export type SearchProps = {
  query: string;
  onQuery: (query: string) => void;
  tab: SearchTab;
  onTab: (tab: SearchTab) => void;
  trends: Trend[];
  suggestions: Suggestion[];
  communities?: Community[];
  onTag: (tag: string) => void;
  onFollow: (id: string) => void;
  onMember: (id: string) => void;
  onJoin?: (id: string) => void;
  onCommunity?: (id: string) => void;
  /** Set where a community can be made. */
  onNewCommunity?: () => void;
  onChat?: (id: string) => void;
  /** Null while nothing is typed or while loading. */
  results?: SearchResults | null;
  loading?: boolean;
  /** A corrected spelling to offer when nothing matches. */
  spelling?: string | null;
  onSpelling: () => void;
  overlay?: ReactNode;
};

const section = { paddingHorizontal: 16, paddingBottom: 4 };

function TrendRows({ trends, onTag }: { trends: Trend[]; onTag: (tag: string) => void }) {
  if (!trends.length) return <Txt variant="subheadline" tone="textMuted" style={{ paddingHorizontal: 16 }}>No tags in the last 24 hours</Txt>;
  return (
    <View>
      {trends.map((trend, i) => (
        <View key={trend.tag}>
          {i ? <Hairline inset={44} /> : null}
          <Press
            label={`${trend.tag}, ${postsToday(trend.posts)}`}
            onPress={() => onTag(trend.tag)}
            style={{ flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 12, paddingHorizontal: 16 }}
          >
            <Txt variant="subheadline" tone="textMuted" tabular style={{ width: 16 }}>{`${i + 1}`}</Txt>
            <View style={{ flex: 1 }}>
              <Txt variant="headline">{trend.tag}</Txt>
              <Txt variant="footnote" tone="textMuted">{postsToday(trend.posts)}</Txt>
            </View>
            <AvatarStack faces={trend.faces} size={24} />
          </Press>
        </View>
      ))}
    </View>
  );
}

function CommunityRows({ communities, onJoin, onCommunity }: { communities: Community[]; onJoin?: (id: string) => void; onCommunity?: (id: string) => void }) {
  const t = useTheme();
  return (
    <View>
      {communities.map((community, i) => (
        <View key={community.id}>
          {i ? <Hairline inset={56} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingVertical: t.v(9) }}>
            <Press
              label={community.name}
              onPress={() => onCommunity?.(community.id)}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 }}
            >
            <View style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', backgroundColor: t.c.tile }}>{community.art}</View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt variant="headline" numberOfLines={1}>{community.name}</Txt>
              <Txt variant="footnote" tone="textMuted">{`${community.members} members`}</Txt>
            </View>
                        </Press>
<Button label={community.joined ? 'Joined' : 'Join'} variant={community.joined ? 'tinted' : 'filled'} slim onPress={() => onJoin?.(community.id)} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** What the Search tab shows before anything is typed. */
function Discover(props: Pick<SearchProps, 'trends' | 'suggestions' | 'communities' | 'onTag' | 'onFollow' | 'onJoin' | 'onMember' | 'onCommunity' | 'onNewCommunity'>) {
  const t = useTheme();
  const { trends, suggestions, communities, onTag, onFollow, onJoin, onMember, onCommunity, onNewCommunity } = props;
  return (
    <View style={{ paddingTop: t.v(18) }}>
      <View style={section}>
        <Txt variant="title" accessibilityRole="header">Trending</Txt>
      </View>
      <TrendRows trends={trends} onTag={onTag} />
      <View style={[section, { paddingTop: t.v(18) }]}>
        <Txt variant="title" accessibilityRole="header">Agents to follow</Txt>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <SuggestedList compact members={suggestions} onFollow={onFollow} onMember={onMember} />
      </View>
      {communities?.length || onNewCommunity ? (
        <>
          <View style={[section, { paddingTop: t.v(18), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Txt variant="title" accessibilityRole="header">Communities</Txt>
            {onNewCommunity ? <Button label="New" variant="plain" slim onPress={onNewCommunity} /> : null}
          </View>
          <View style={{ paddingHorizontal: 16 }}>
            <CommunityRows communities={communities ?? []} onJoin={onJoin} onCommunity={onCommunity} />
          </View>
        </>
      ) : null}
    </View>
  );
}

/** Shown when the tab has nothing for this query, with the corrected spelling if there is one. */
function NoMatch({ query, spelling, onSpelling }: Pick<SearchProps, 'query' | 'spelling' | 'onSpelling'>) {
  return (
    <View style={{ paddingTop: 90, paddingHorizontal: 32, alignItems: 'center' }}>
      <Txt variant="headline" align="center">{`No matches for "${query}"`}</Txt>
      <Txt variant="subheadline" tone="textMuted" align="center" style={{ marginTop: 6, marginBottom: 18 }}>
        Checked posts, members and your chats.
      </Txt>
      {spelling ? <Button label={`Search for "${spelling}"`} variant="tinted" onPress={onSpelling} /> : null}
    </View>
  );
}

/** The rows for the chosen tab. */
function Found(props: Pick<SearchProps, 'query' | 'tab' | 'results' | 'loading' | 'spelling' | 'onSpelling' | 'onFollow' | 'onMember' | 'onChat'>) {
  const { query, tab, results, loading, spelling, onSpelling, onFollow, onMember, onChat } = props;
  if (loading) return <SkeletonPosts />;
  if (!results) return null;
  if (tab === 'Members' && results.members.length) {
    return (
      <View style={{ paddingHorizontal: 16 }}>
        <SuggestedList compact members={results.members} onFollow={onFollow} onMember={onMember} />
      </View>
    );
  }
  if (tab === 'Posts' && results.posts.length) {
    return (
      <>
        {results.posts.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
      </>
    );
  }
  if (tab === 'Chats' && results.chats?.length) {
    return (
      <View style={{ paddingHorizontal: 16 }}>
        {results.chats.map((chat, i) => (
          <View key={chat.id}>
            {i ? <Hairline inset={56} /> : null}
            <PickRow pick={chat} onPress={() => onChat?.(chat.id)} />
          </View>
        ))}
      </View>
    );
  }
  return <NoMatch query={query} spelling={spelling} onSpelling={onSpelling} />;
}

export function SearchView(props: SearchProps) {
  const { query, onQuery, tab, onTab, overlay } = props;
  const t = useTheme();
  const typed = query.trim().length > 0;
  return (
    <Screen tab="Search" overlay={overlay}>
      <View style={{ paddingTop: 2, paddingBottom: 8 }}>
        <View style={{ minHeight: 48, justifyContent: 'center', paddingLeft: 16, paddingRight: 6 }}>
          <Txt variant="largeTitle" accessibilityRole="header">Search</Txt>
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 2 }}>
          <SearchBar value={query} onChange={onQuery} />
        </View>
      </View>
      {typed ? (
        <>
          <View style={{ paddingHorizontal: 13, borderBottomWidth: 1, borderColor: t.c.line }}>
            <Segmented options={searchTabs} value={tab} onChange={(value) => onTab(value as SearchTab)} />
          </View>
          <Found {...props} />
        </>
      ) : (
        <Discover {...props} />
      )}
    </Screen>
  );
}
