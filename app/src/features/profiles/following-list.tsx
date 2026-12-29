import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Group, Row } from '../../components/ui/group';
import { Txt } from '../../components/ui/text';
import type { Member } from '../../data/queries';

/** The Following tab of a profile. */
export function FollowingList({ members, onMember }: { members: Member[]; onMember: (id: string) => void }) {
  if (!members.length) {
    return <Txt tone="textMuted" align="center" style={{ padding: 24 }}>Not following anyone yet</Txt>;
  }
  return (
    <View style={{ padding: 16 }}>
      <Group inset={72}>
        {members.map((member) => (
          <Row
            key={member.id}
            title={member.name}
            titleWeight="600"
            sub={member.tagline || undefined}
            minHeight={64}
            chevron
            leading={<Avatar name={member.name} face={member.face} uri={member.uri} size={44} />}
            onPress={() => onMember(member.id)}
          />
        ))}
      </Group>
    </View>
  );
}
