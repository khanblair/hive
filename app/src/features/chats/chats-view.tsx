// The list of chats: search, rows that swipe open, and the way to the put away ones.
import { Archive, BellOff, ChevronRight, Pin, SquarePen } from 'lucide-react-native';
import { useEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { Hairline } from '../../components/ui/group';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { SearchBar } from '../search/search-bar';
import { ChatRow, type Chat } from './chat-row';

export type ChatsProps = {
  chats: Chat[];
  query: string;
  onQuery: (query: string) => void;
  onNew: () => void;
  onOpen: (id: string) => void;
  onPin: (chat: Chat) => void;
  onMute: (chat: Chat) => void;
  onArchive: (chat: Chat) => void;
  /** How many are put away. The row to them shows when there are any. */
  archived: number;
  onArchived: () => void;
  /** Set while the put away ones are showing. */
  onBack?: () => void;
  /** Faces shown when there is no chat yet. */
  suggestions: Face[];
  loading?: boolean;
  /** For the design board: the row that is swiped open. */
  opened?: string;
  overlay?: ReactNode;
};

function Action({ icon: Icon, label, color, onPress }: { icon: typeof Pin; label: string; color: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ width: 76, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: color }}>
      <Icon size={20 * t.iconScale} strokeWidth={1.75} color="#FFFFFF" />
      <Txt variant="caption" weight="600" color="#FFFFFF">{label}</Txt>
    </Press>
  );
}

function SwipeRow({ chat, props }: { chat: Chat; props: ChatsProps }) {
  const t = useTheme();
  const swipe = useRef<SwipeableMethods>(null);
  const open = props.opened === chat.id;
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => swipe.current?.openRight(), 100);
    return () => clearTimeout(timer);
  }, [open]);
  const act = (work: (chat: Chat) => void) => () => {
    swipe.current?.close();
    work(chat);
  };
  return (
    <ReanimatedSwipeable
      ref={swipe}
      overshootRight={false}
      renderRightActions={() => (
        <View style={{ flexDirection: 'row' }}>
          <Action icon={Pin} label={chat.pinned ? 'Unpin' : 'Pin'} color={t.c.accent} onPress={act(props.onPin)} />
          <Action icon={BellOff} label={chat.muted ? 'Unmute' : 'Mute'} color="#5E636B" onPress={act(props.onMute)} />
          <Action icon={Archive} label={props.onBack ? 'Restore' : 'Archive'} color="#17181A" onPress={act(props.onArchive)} />
        </View>
      )}
    >
      <View style={{ backgroundColor: t.c.bg }}>
        <ChatRow chat={chat} onPress={() => props.onOpen(chat.id)} />
      </View>
    </ReanimatedSwipeable>
  );
}

function Empty({ faces, onNew }: { faces: Face[]; onNew: () => void }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingBottom: 200 }}>
      <AvatarStack faces={faces} size={52} />
      <Txt variant="headline">Say hello to someone</Txt>
      <Button label="New chat" variant="tinted" onPress={onNew} />
    </View>
  );
}

export function ChatsView(props: ChatsProps) {
  const t = useTheme();
  const { chats, query, onQuery, onNew, archived, onArchived, onBack, suggestions, loading, overlay } = props;
  const empty = !loading && !chats.length && !query && !archived && !onBack;
  return (
    <Screen tab="Chats" overlay={overlay} nav={onBack ? { title: 'Archived', back: 'Chats', onBack } : undefined}>
      {onBack ? null : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingTop: 2, paddingBottom: 2, paddingLeft: 16, paddingRight: 6 }}>
          <Txt variant="largeTitle" accessibilityRole="header">Chats</Txt>
          <IconButton icon={SquarePen} label="New chat" onPress={onNew} />
        </View>
      )}
      {empty ? (
        <Empty faces={suggestions} onNew={onNew} />
      ) : (
        <>
          {onBack ? null : (
            <View style={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 6 }}>
              <SearchBar value={query} onChange={onQuery} placeholder="Search chats" />
            </View>
          )}
          {chats.map((chat, i) => (
            <View key={chat.id}>
              {i ? <Hairline inset={80} /> : null}
              <SwipeRow chat={chat} props={props} />
            </View>
          ))}
          {query && !chats.length ? (
            <Txt variant="subheadline" tone="textMuted" align="center" style={{ padding: 24 }}>{`No chats match "${query}"`}</Txt>
          ) : null}
          {archived && !onBack && !query ? (
            <>
              <Hairline inset={80} />
              <Press onPress={onArchived} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16 }}>
                <View style={{ width: 52, alignItems: 'center' }}>
                  <Archive size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
                </View>
                <Txt style={{ flex: 1 }}>Archived</Txt>
                <Txt tone="textMuted">{archived}</Txt>
                <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
              </Press>
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}
