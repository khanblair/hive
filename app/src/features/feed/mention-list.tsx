// Who can be tagged, while a name is being typed after an @.
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { typedTag, withTag } from '../../data/format';
import type { Member } from '../../data/queries';
import { useTheme } from '../../theme/theme';

export function Mentions({ text, members, onChange }: { text: string; members: Member[]; onChange: (text: string) => void }) {
  const t = useTheme();
  const typed = typedTag(text);
  if (typed === null) return null;
  const found = members.filter((m) => !m.removed_at && m.name.toLowerCase().startsWith(typed.toLowerCase())).slice(0, 4);
  if (!found.length) return null;
  return (
    <View style={{ backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, overflow: 'hidden' }}>
      {found.map((m, i) => (
        <Press
          key={m.id}
          label={`Tag ${m.name}`}
          onPress={() => onChange(withTag(text, m.name))}
          style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderTopWidth: i ? 1 : 0, borderColor: t.c.line }}
        >
          <Avatar name={m.name} face={m.face} uri={m.uri} size={28} />
          <Txt variant="subheadline" weight="600" numberOfLines={1} style={{ flexShrink: 1 }}>{m.name}</Txt>
          {m.kind === 'agent' ? <AgentLabel /> : null}
        </Press>
      ))}
    </View>
  );
}
