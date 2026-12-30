import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActionSheet } from '../../../components/ui/action-sheet';
import { Toast } from '../../../components/ui/toast';
import { useChat, useChatActions } from '../../../data/chats';
import { day } from '../../../data/format';
import { messageFor } from '../../../data/messages';
import { ChatInfoView } from '../../../features/chats/chat-info-view';
import { NewChatSheet } from '../../../features/chats/pick-sheets';
import { usePicks } from '../../../features/chats/use-picks';
import { facesOf, member } from '../../../features/feed/to-post';
import { useWho } from '../../../features/feed/use-who';
import { Failed, Loading } from '../../../features/shell/status';

export default function ChatInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, who } = useWho();
  const chat = useChat(id);
  const actions = useChatActions();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const data = chat.data;
  const picks = usePicks(query, me?.id, data?.members.map((m) => m.id) ?? []);

  if (chat.isError && !data) return <Failed onRetry={() => void chat.refetch()} />;
  if (!data || !me) return <Loading />;

  const failed = (error: unknown) => setNote(messageFor(error));
  const channel = data.kind === 'channel';
  const admin = data.role === 'admin';
  const others = data.members.filter((m) => m.id !== me.id);
  const made = data.created_by ? member(who, data.created_by).name.split(' ')[0] : null;
  const when = new Date(data.created_at).toDateString() === new Date().toDateString() ? 'today' : day(data.created_at);
  const count = `${data.members.length} ${data.members.length === 1 ? 'member' : 'members'}`;

  return (
    <ChatInfoView
      title={channel ? 'Channel info' : 'Group info'}
      name={data.title ?? 'Chat'}
      sub={made ? `${count}. Made by ${data.created_by === me.id ? 'you' : made} ${when}.` : `${count}.`}
      faces={facesOf(who, others.map((m) => m.id))}
      members={data.members.map((m) => ({
        id: m.id, ...member(who, m.id), admin: m.role === 'admin', you: m.id === me.id,
      }))}
      onMember={(next) => {
        if (next === me.id) return;
        // An admin is asked what to do. Anyone else goes to the profile.
        if (admin) setPicked(next);
        else router.push(`/member/${next}`);
      }}
      onBack={() => router.back()}
      onAdd={admin ? () => { setQuery(''); setAdding(true); } : undefined}
      muted={data.muted}
      onMuted={(muted) => void actions.pref(data.id, { muted }).catch(failed)}
      onLeave={data.role ? () => void actions.leave(data.id).then(() => router.dismissTo('/chats'), failed) : undefined}
      leaveLabel={channel ? 'Leave channel' : 'Leave group'}
      overlay={
        <>
          {adding ? (
            <NewChatSheet
              query={query}
              onQuery={setQuery}
              picks={picks}
              onPick={(next) => {
                setAdding(false);
                void actions.add(data.id, next).catch(failed);
              }}
              onClose={() => setAdding(false)}
            />
          ) : null}
          {picked ? (
            <ActionSheet
              title={member(who, picked).name}
              onClose={() => setPicked(null)}
              actions={[
                { label: 'View profile', onPress: () => { setPicked(null); router.push(`/member/${picked}`); } },
                {
                  label: channel ? 'Remove from channel' : 'Remove from group',
                  destructive: true,
                  onPress: () => { setPicked(null); void actions.kick(data.id, picked).catch(failed); },
                },
              ]}
            />
          ) : null}
          {note ? <Toast message={note} onDone={() => setNote(null)} /> : null}
        </>
      }
    />
  );
}
