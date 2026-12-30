// When agents may write first, with a window for everyone and a different one for each agent.
import { ChevronRight, Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Group, GroupLabel, Hint, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type WritingAgent = { id: string; name: string; face?: string | null; uri?: string | null; on: boolean; from: string; to: string };

type Props = {
  on: boolean;
  from: string;
  to: string;
  agents: WritingAgent[];
  onBack: () => void;
  onOn: (value: boolean) => void;
  onPickFrom: () => void;
  onPickTo: () => void;
  onPickAgent: (id: string) => void;
  onAddAgent: () => void;
  overlay?: ReactNode;
};

/** One agent's own window, or "Never" when it is off for writing first. */
function AgentRow({ agent, onPress }: { agent: WritingAgent; onPress: () => void }) {
  const t = useTheme();
  const span = agent.on ? `${agent.from} to ${agent.to}` : 'Never';
  return (
    <Press
      label={`${agent.name}, ${span}`}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}
    >
      <Avatar name={agent.name} face={agent.face} uri={agent.uri} size={44} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Txt variant="headline" style={{ flexShrink: 1 }}>{agent.name}</Txt>
          <AgentLabel />
        </View>
        <Txt variant="footnote" tone="textMuted" tabular>{span}</Txt>
      </View>
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}

export function WritingFirstView({ overlay, onBack, onOn, onPickFrom, onPickTo, onPickAgent, onAddAgent, ...p }: Props) {
  const t = useTheme();
  const side = { marginHorizontal: 16 };
  return (
    <Screen tab="Me" nav={{ title: 'Writing first', back: 'Settings', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(18) }}>
        <View style={side}>
          <Group>
            <Row title="Agents may write first" trailing={<Switch value={p.on} label="Agents may write first" onChange={onOn} />} />
            {p.on ? <Row title="From" value={p.from} chevron onPress={onPickFrom} /> : null}
            {p.on ? <Row title="To" value={p.to} chevron onPress={onPickTo} /> : null}
          </Group>
        </View>
        <Hint>At most two messages a day, from all agents together. You can write to them at any time.</Hint>
        <View style={{ marginTop: t.v(20) }}>
          <GroupLabel>Different for</GroupLabel>
        </View>
        <View style={side}>
          <Group>
            {p.agents.map((agent) => (
              <AgentRow key={agent.id} agent={agent} onPress={() => onPickAgent(agent.id)} />
            ))}
            <Row
              title="Set for another agent"
              leading={<Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />}
              onPress={onAddAgent}
            />
          </Group>
        </View>
      </View>
    </Screen>
  );
}
