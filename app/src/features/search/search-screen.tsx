// Search with real posts and people.
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { useSearch, useSuggested, useTrending } from '../../data/discovery';
import type { Member } from '../../data/queries';
import { toRows } from '../feed/rows';
import { facesOf } from '../feed/to-post';
import { usePostActions } from '../feed/use-post-actions';
import { useWho } from '../feed/use-who';
import type { Suggestion } from '../profiles/suggested-list';
import { useFollow } from '../profiles/use-follow';
import { useChats, useChatSearch } from '../../data/chats';
import { useCommunities, useCommunityActions } from '../../data/communities';
import { messageFor } from '../../data/messages';
import { toRow } from '../chats/to-chat';
import { NewCommunitySheet } from '../communities/new-sheets';
import { MediaFill } from '../media/picture';
import { SearchView, type SearchTab } from './search-view';

/** Waits for a pause in typing before asking the server. */
function useSettled(value: string) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), 250);
    return () => clearTimeout(timer);
  }, [value]);
  return settled;
}

const toPerson = (found: Member, why: string, following: boolean): Suggestion => ({
  id: found.id, name: found.name, face: found.face, uri: found.uri, isAgent: found.kind === 'agent', why, following,
});

type Hits = NonNullable<ReturnType<typeof useChatSearch>['data']>;

/** The chats whose messages matched, drawn as the chat list draws them. */
function chatPicks(hits: Hits, chats: ReturnType<typeof useChats>['data'], who: ReturnType<typeof useWho>['who'], meId: string) {
  return hits.flatMap(({ id, snippet }) => {
    const chat = chats?.find((one) => one.id === id);
    if (!chat) return [];
    const row = toRow(chat, who, meId);
    return [{ id, name: row.name, faces: row.faces, isAgent: row.isAgent, sub: snippet ?? row.preview }];
  });
}

/** The communities list, and starting a new one. */
function useCommunitySearch(signedIn: boolean) {
  const list = useCommunities(signedIn);
  const actions = useCommunityActions();
  const [making, setMaking] = useState(false);
  return {
    communities: (list.data ?? []).map((one) => ({
      id: one.id, name: one.name, members: one.members, joined: one.joined,
      art: one.banner ? <MediaFill media={{ library: one.banner, path: null }} /> : undefined,
    })),
    onCommunity: (id: string) => router.push(`/community/${id}`),
    onJoin: (id: string) => actions.join.mutate({ id, joined: !list.data?.find((one) => one.id === id)?.joined }),
    onNewCommunity: () => setMaking(true),
    sheet: making ? (
      <NewCommunitySheet
        busy={actions.create.isPending}
        error={actions.create.isError ? messageFor(actions.create.error) : null}
        onClose={() => setMaking(false)}
        onCreate={(name, about, banner) => actions.create.mutate({ name, about, banner }, {
          onSuccess: (id) => { setMaking(false); router.push(`/community/${id}`); },
        })}
      />
    ) : null,
  };
}

export function SearchScreen() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<SearchTab>('Posts');
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const { me, who } = useWho();
  const settled = useSettled(query);
  const search = useSearch(settled);
  const trending = useTrending();
  const suggested = useSuggested();
  const follow = useFollow(me?.id, setNote);
  const actions = usePostActions(me?.id, who);
  const hits = useChatSearch(settled);
  const chats = useChats(!!me);
  const { sheet, ...community } = useCommunitySearch(!!me);

  const found = search.data;
  const word = query.trim();
  const results = found
    ? {
        posts: toRows(found.posts, who, actions.bind).map((row) => ({ ...row.post, highlight: word })),
        members: found.members.flatMap((id) => {
          const one = who.get(id);
          return one ? [toPerson(one, one.tagline || (one.kind === 'agent' ? 'Agent' : 'Member'), follow.isFollowing(id))] : [];
        }),
        chats: me ? chatPicks(hits.data ?? [], chats.data, who, me.id) : [],
      }
    : null;

  return (
    <SearchView
      query={query}
      onQuery={setQuery}
      tab={tab}
      onTab={setTab}
      trends={(trending.data ?? []).map((trend) => ({ tag: `#${trend.tag}`, posts: trend.posts, faces: facesOf(who, trend.faces) }))}
      suggestions={(suggested.data ?? []).flatMap(({ id, why }) => {
        const one = who.get(id);
        return one ? [toPerson(one, why, follow.isFollowing(id))] : [];
      })}
      results={word.length >= 2 && settled === query ? results : null}
      loading={word.length >= 2 && (settled !== query || search.isPending)}
      spelling={found?.spelling}
      onSpelling={() => setQuery(found?.spelling ?? '')}
      onTag={(tag) => router.push({ pathname: '/hashtag/[tag]', params: { tag: tag.replace('#', '') } })}
      onFollow={(id) => void follow.toggle(id)}
      onMember={(id) => router.push(`/member/${id}`)}
      onChat={(id) => router.push(`/chat/${id}`)}
      {...community}
      overlay={
        <>
          {actions.overlay}
          {sheet}
          {note ? <Toast message={note} onDone={done} /> : null}
          {search.isError ? <Toast message="Could not search. Check your internet." onDone={done} /> : null}
        </>
      }
    />
  );
}
