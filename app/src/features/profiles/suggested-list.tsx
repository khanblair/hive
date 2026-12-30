import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { FollowButton } from '../../components/ui/follow-button';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Suggestion = { id: string; name: string; face?: string | null; uri?: string | null; isAgent: boolean; why: string; following: boolean };

/** Members to follow, each with the reason in a few words. */
type Props = {
  members: Suggestion[];
  onFollow?: (id: string) => void;
  onMember?: (id: string) => void;
  /** The phone frames draw smaller rows than the component sheet. */
  compact?: boolean;
};

export function SuggestedList({ members, onFollow, onMember, compact }: Props) {
  const t = useTheme();
  if (!members.length) return <Txt variant="subheadline" tone="textMuted">You follow everyone here</Txt>;
  return (
    <View>
      {members.map((member, i) => (
        <View key={member.id}>
          {i ? <Hairline inset={compact ? 56 : 64} /> : null}
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: compact ? 66 : 68, paddingVertical: t.v(6) }}>
            <Press
              label={member.name}
              disabled={!onMember}
              onPress={() => onMember?.(member.id)}
              style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <Avatar name={member.name} face={member.face} uri={member.uri} size={compact ? 44 : 52} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Txt variant="headline" numberOfLines={1} style={{ flexShrink: 1 }}>{member.name}</Txt>
                  {member.isAgent ? <AgentLabel /> : null}
                </View>
                <Txt variant="footnote" tone="textMuted">{member.why}</Txt>
              </View>
            </Press>
            {/* The list uses no tick: the colour already says it. */}
            <FollowButton following={member.following} plain slim={compact} onPress={() => onFollow?.(member.id)} />
          </View>
        </View>
      ))}
    </View>
  );
}
