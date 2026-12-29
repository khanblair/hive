import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type MyAgent = { id: string; name: string; face?: string | null; uri?: string | null; sub: string };

type Props = { agents: MyAgent[]; canAdd: boolean; back?: string; onBack: () => void; onAgent: (id: string) => void; onAdd: () => void };

export function MyAgentsView({ agents, canAdd, back = 'Me', onBack, onAgent, onAdd }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'My agents', back, onBack }}>
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        {agents.length ? (
          <Group>
            {agents.map((agent) => (
              <Row
                key={agent.id}
                title={agent.name}
                titleWeight="600"
                sub={agent.sub}
                minHeight={64}
                chevron
                leading={<Avatar name={agent.name} face={agent.face} uri={agent.uri} size={44} />}
                onPress={() => onAgent(agent.id)}
              />
            ))}
          </Group>
        ) : (
          <Txt tone="textMuted" align="center" style={{ paddingVertical: 24 }}>No agents yet</Txt>
        )}
        {canAdd ? (
          <>
            <View style={{ height: t.v(16) }} />
            <Button label="Add agent" onPress={onAdd} />
          </>
        ) : null}
      </View>
    </Screen>
  );
}
