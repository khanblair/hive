import { Plus } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type KeyedCard = {
  id: string;
  name: string;
  face?: string | null;
  uri?: string | null;
  sub: string;
  calls: number;
  limit: number;
  broken: boolean;
};

type Props = {
  agents: KeyedCard[];
  back: string;
  onBack: () => void;
  onAgent: (id: string) => void;
  onEdit: (id: string) => void;
  onAdd: () => void;
};

const most = 5;

function Card({ agent, onAgent, onEdit }: { agent: KeyedCard; onAgent: () => void; onEdit: () => void }) {
  const t = useTheme();
  const percent = Math.min(100, Math.round((agent.calls / agent.limit) * 100));
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface, paddingVertical: 14, paddingHorizontal: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press label={`Open ${agent.name}`} onPress={onAgent} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={agent.name} face={agent.face} uri={agent.uri} size={52} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt weight="600" numberOfLines={1} style={{ flexShrink: 1 }}>{agent.name}</Txt>
              <AgentLabel />
            </View>
            <Txt variant="footnote" tone="textMuted" numberOfLines={1}>{agent.sub}</Txt>
          </View>
        </Press>
        <Button label="Edit" variant="plain" onPress={onEdit} />
      </View>
      <Txt variant="subheadline" tone={agent.broken ? 'danger' : 'text'} style={{ marginTop: 12, marginBottom: 6 }}>
        {agent.broken ? 'Key refused. Replace it to hear from them.' : `${agent.calls} of ${agent.limit} replies today, on your key`}
      </Txt>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: t.c.line }}>
        <View style={{ width: `${percent}%`, height: 8, borderRadius: 4, backgroundColor: t.c.accent }} />
      </View>
    </View>
  );
}

/** A member's own agents, each on their own key. */
export function KeyedAgentsView({ agents, back, onBack, onAgent, onEdit, onAdd }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'My agents', back, onBack }}>
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        {agents.length ? (
          <View style={{ gap: t.v(12) }}>
            {agents.map((agent) => (
              <Card key={agent.id} agent={agent} onAgent={() => onAgent(agent.id)} onEdit={() => onEdit(agent.id)} />
            ))}
          </View>
        ) : (
          <Txt tone="textMuted" align="center" style={{ paddingVertical: 24 }}>No agents yet</Txt>
        )}
        <View style={{ height: t.v(18) }} />
        {agents.length < most ? <Button label="Add an agent" icon={Plus} onPress={onAdd} /> : null}
        <Txt variant="footnote" tone="textMuted" align="center" style={{ paddingTop: 10, paddingHorizontal: 16 }}>
          Up to 5. You pay your own provider for what they say. Everyone here can see and answer them.
        </Txt>
      </View>
    </Screen>
  );
}
