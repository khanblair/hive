// The chats tab with real chats.
import { router } from 'expo-router';
import { useState } from 'react';
import { openDm, useChatActions, useChats, useChatSearch } from '../../data/chats';
import { useWho } from '../feed/use-who';
import { facesOf } from '../feed/to-post';
import { ChatsView } from './chats-view';
import type { Chat } from './chat-row';
import type { Pick } from './pick-row';
import { NewChatSheet } from './pick-sheets';
import { toRow } from './to-chat';
import { usePicks } from './use-picks';

export function ChatsScreen() {
  const { me, who, members } = useWho();
  const chats = useChats(!!me);
  const [query, setQuery] = useState('');
  const [archived, setArchived] = useState(false);
  const [adding, setAdding] = useState(false);
  const [wanted, setWanted] = useState('');
  const actions = useChatActions();
  const hits = useChatSearch(query);
  const picks: Pick[] = usePicks(wanted, me?.id);

  const all = me ? (chats.data ?? []) : [];
  const word = query.trim().toLowerCase();
  const found = new Map((hits.data ?? []).map((hit) => [hit.id, hit.snippet]));
  const rows: Chat[] = all
    .filter((chat) => word || chat.archived === archived)
    .map((chat) => toRow(chat, who, me!.id))
    .filter((row) => !word || row.name.toLowerCase().includes(word) || found.has(row.id))
    .map((row) => (word && found.get(row.id) ? { ...row, preview: found.get(row.id)! } : row));

  const agents = members.filter((m) => m.kind === 'agent' && !m.removed_at).slice(0, 3);
  const open = (id: string) => router.push(`/chat/${id}`);
  const start = (member: string) => {
    setAdding(false);
    void openDm(member).then(open);
  };

  return (
    <ChatsView
      chats={rows}
      loading={chats.isPending}
      query={query}
      onQuery={setQuery}
      onNew={() => {
        setWanted('');
        setAdding(true);
      }}
      onOpen={open}
      onPin={(chat) => void actions.pref(chat.id, { pinned: !chat.pinned })}
      onMute={(chat) => void actions.pref(chat.id, { muted: !chat.muted })}
      onArchive={(chat) => void actions.pref(chat.id, { archived: !archived })}
      archived={all.filter((chat) => chat.archived).length}
      onArchived={() => setArchived(true)}
      onBack={archived ? () => setArchived(false) : undefined}
      suggestions={facesOf(who, agents.map((m) => m.id))}
      overlay={
        adding ? (
          <NewChatSheet
            query={wanted}
            onQuery={setWanted}
            picks={picks}
            onPick={start}
            onNewGroup={() => {
              setAdding(false);
              router.push('/new-group');
            }}
            onClose={() => setAdding(false)}
          />
        ) : null
      }
    />
  );
}
