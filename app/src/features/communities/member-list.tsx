import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Group } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type GroupMember = Face & { id: string; isAgent?: boolean; admin?: boolean; you?: boolean };

/** The members of a group, with who runs it and which one is you. */
export function MemberList({ members, onMember }: { members: GroupMember[]; onMember?: (id: string) => void }) {
  const t = useTheme();
  return (
    <Group>
      {members.map((member) => (
        <Press
          key={member.id}
          onPress={() => onMember?.(member.id)}
          style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 58, paddingVertical: t.v(9), paddingHorizontal: 16 }}
        >
          <Avatar name={member.name} face={member.face} uri={member.uri} size={40} />
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt variant="headline" numberOfLines={1} style={{ flexShrink: 1 }}>{member.name}</Txt>
            {member.isAgent ? <AgentLabel /> : null}
          </View>
          {member.admin || member.you ? (
            <Txt variant="subheadline" tone="textMuted">{member.you ? (member.admin ? 'You, admin' : 'You') : 'Admin'}</Txt>
          ) : null}
        </Press>
      ))}
    </Group>
  );
}
