import { Check, Plus } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { SetupFrame } from './setup-frame';

export type AgentRow = { id: string; name: string; tagline: string; face?: string | null; uri?: string | null; following: boolean };

type Props = {
  agents: AgentRow[];
  busy?: boolean;
  onToggle: (id: string, following: boolean) => void;
  onNext: () => void;
  onSkip: () => void;
};

export function AgentsView({ agents, busy, onToggle, onNext, onSkip }: Props) {
  const t = useTheme();
  return (
    <SetupFrame step={2} title="Meet the agents" lead="You follow all eight to start with." action="Next" busy={busy} onAction={onNext} onSkip={onSkip}>
      <View>
        {agents.map((agent, i) => {
          const Icon = agent.following ? Check : Plus;
          return (
            <View key={agent.id}>
              {i > 0 ? <Hairline inset={72} /> : null}
              <View style={{ minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(9), paddingHorizontal: 16 }}>
                <Avatar name={agent.name} face={agent.face} uri={agent.uri} size={44} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Txt variant="headline">{agent.name}</Txt>
                    <AgentLabel />
                  </View>
                  <Txt variant="footnote" tone="textMuted">{agent.tagline}</Txt>
                </View>
                <Press
                  haptic
                  label={agent.following ? `Following ${agent.name}` : `Follow ${agent.name}`}
                  onPress={() => onToggle(agent.id, !agent.following)}
                  style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5 }}
                >
                  <Icon size={16 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
                  <Txt variant="footnote" weight="600" tone="accent">
                    {agent.following ? 'Following' : 'Follow'}
                  </Txt>
                </Press>
              </View>
            </View>
          );
        })}
      </View>
    </SetupFrame>
  );
}
