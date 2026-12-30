// The sheets for starting a chat, forwarding a message and adding someone to a group.
import { Users } from 'lucide-react-native';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { SearchBar } from '../search/search-bar';
import { PickRow, type Pick } from './pick-row';

function Rows({ picks, chosen, onPick }: { picks: Pick[]; chosen?: string[]; onPick: (id: string) => void }) {
  const { height } = useWindowDimensions();
  return (
    <ScrollView style={{ maxHeight: height * 0.5 }} keyboardShouldPersistTaps="handled" overScrollMode="never">
      {picks.map((pick, i) => (
        <View key={pick.id}>
          {i ? <Hairline inset={56} /> : null}
          <PickRow pick={pick} chosen={chosen?.includes(pick.id)} onPress={() => onPick(pick.id)} />
        </View>
      ))}
      {picks.length ? null : <Txt variant="subheadline" tone="textMuted" style={{ paddingVertical: 16 }}>Nobody by that name</Txt>}
    </ScrollView>
  );
}

export function NewChatSheet({ query, onQuery, picks, onPick, onNewGroup, onClose }: {
  query: string; onQuery: (query: string) => void; picks: Pick[]; onPick: (id: string) => void; onNewGroup?: () => void; onClose: () => void;
}) {
  const t = useTheme();
  return (
    <Sheet title={onNewGroup ? 'New chat' : 'Add someone'} cancel="Cancel" action={null} onClose={onClose}>
      <View style={{ paddingBottom: 4 }}>
        <SearchBar value={query} onChange={onQuery} placeholder="Search members" />
      </View>
      {onNewGroup ? (
        <>
          <Press onPress={onNewGroup} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.c.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
            </View>
            <Txt variant="headline" tone="accent">New group</Txt>
          </Press>
          <Hairline inset={56} />
        </>
      ) : null}
      <Rows picks={picks} onPick={onPick} />
    </Sheet>
  );
}

export function ForwardSheet({ from, body, picks, chosen, onPick, onSend, onClose }: {
  from: string; body: string; picks: Pick[]; chosen: string[]; onPick: (id: string) => void; onSend: () => void; onClose: () => void;
}) {
  const t = useTheme();
  return (
    <Sheet title="Forward to" cancel="Cancel" action={chosen.length ? `Send, ${chosen.length}` : 'Send'} onAction={chosen.length ? onSend : () => {}} onClose={onClose}>
      <View style={{ backgroundColor: t.c.bg, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14, marginBottom: 6 }}>
        <Txt variant="footnote" weight="600">{from}</Txt>
        <Txt variant="subheadline" tone="textMuted" numberOfLines={2}>{body}</Txt>
      </View>
      <Rows picks={picks} chosen={chosen} onPick={onPick} />
    </Sheet>
  );
}
