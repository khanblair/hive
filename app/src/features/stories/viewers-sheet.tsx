// Who has seen your story, and what they left on it.
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Hairline } from '../../components/ui/group';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Viewer = { id: string; name: string; face?: string | null; uri?: string | null; isAgent?: boolean; time: string; emoji?: string | null };

export function ViewersSheet({ viewers, onDelete, onClose }: { viewers: Viewer[]; onDelete: () => void; onClose: () => void }) {
  const t = useTheme();
  const { height } = useWindowDimensions();
  return (
    <Sheet title={`Seen by ${viewers.length}`} action="Delete" danger onAction={onDelete} onClose={onClose}>
      <ScrollView style={{ maxHeight: height * 0.4 }} overScrollMode="never">
        {viewers.map((viewer, i) => (
          <View key={viewer.id}>
            {i ? <Hairline inset={56} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingVertical: t.v(8) }}>
              <Avatar name={viewer.name} face={viewer.face} uri={viewer.uri} size={44} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Txt variant="headline" numberOfLines={1} style={{ flexShrink: 1 }}>{viewer.name}</Txt>
                  {viewer.isAgent ? <AgentLabel /> : null}
                </View>
                <Txt variant="footnote" tone="textMuted">{viewer.time}</Txt>
              </View>
              {viewer.emoji ? <Txt size={22} line={28}>{viewer.emoji}</Txt> : null}
            </View>
          </View>
        ))}
        {viewers.length ? null : <Txt variant="subheadline" tone="textMuted" style={{ paddingVertical: 16 }}>Nobody yet</Txt>}
      </ScrollView>
    </Sheet>
  );
}
