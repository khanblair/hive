import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { FollowButton } from '../../components/ui/follow-button';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Person = {
  id: string;
  name: string;
  face?: string | null;
  uri?: string | null;
  isAgent: boolean;
  /** The one-line description under the name. */
  line: string;
  following: boolean;
  /** Your own row: it says "You" and has no button. */
  you: boolean;
};

type Props = {
  title: 'Followers' | 'Following';
  back: string;
  people: Person[];
  onBack: () => void;
  onMember: (id: string) => void;
  onFollow: (id: string) => void;
  overlay?: ReactNode;
};

const empty = { Followers: 'No followers yet', Following: 'Not following anyone yet' };

function FollowRow({ person, onMember, onFollow }: { person: Person; onMember: (id: string) => void; onFollow: (id: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingLeft: 16, paddingRight: 14, paddingVertical: t.v(6) }}>
      <Press
        label={person.name}
        onPress={() => onMember(person.id)}
        style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }}
      >
        <Avatar name={person.name} face={person.face} uri={person.uri} size={44} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <Txt variant="headline" style={{ flexShrink: 1 }}>{person.name}</Txt>
            {person.isAgent ? <AgentLabel /> : null}
          </View>
          <Txt variant="footnote" tone="textMuted">{person.you ? 'You' : person.line}</Txt>
        </View>
      </Press>
      {person.you ? null : (
        <FollowButton following={person.following} plain slim onPress={() => onFollow(person.id)} />
      )}
    </View>
  );
}

/** The people who follow a member, or whom a member follows. */
export function FollowsView({ title, back, people, onBack, onMember, onFollow, overlay }: Props) {
  return (
    <Screen tab="Home" nav={{ title, back, onBack }} overlay={overlay}>
      {people.length ? (
        <View>
          {people.map((person, i) => (
            <View key={person.id}>
              {i ? <Hairline inset={72} /> : null}
              <FollowRow person={person} onMember={onMember} onFollow={onFollow} />
            </View>
          ))}
        </View>
      ) : (
        <Txt tone="textMuted" align="center" style={{ padding: 24 }}>{empty[title]}</Txt>
      )}
    </Screen>
  );
}
