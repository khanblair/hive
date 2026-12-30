// A grid of agents to pick from. A picked agent has a tick and a bold name. The rest are faded.
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type AgentItem = { id: string; name: string; face?: string | null; uri?: string | null };

type Props = { items: AgentItem[]; value: string[]; onChange: (ids: string[]) => void };

export function AgentPicker({ items, value, onChange }: Props) {
  const t = useTheme();
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <View
      style={{
        flexDirection: 'row', flexWrap: 'wrap', paddingTop: 12, paddingBottom: 8, paddingHorizontal: 6,
        backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card,
      }}
    >
      {items.map((item) => (
        <AgentCell key={item.id} item={item} on={value.includes(item.id)} onPress={() => toggle(item.id)} />
      ))}
    </View>
  );
}

function AgentCell({ item, on, onPress }: { item: AgentItem; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={on ? `${item.name}, picked` : item.name}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      haptic
      onPress={onPress}
      style={{ width: '25%', minHeight: 74, alignItems: 'center', gap: 4, opacity: on ? 1 : 0.45 }}
    >
      <View>
        <Avatar name={item.name} face={item.face} uri={item.uri} size={48} />
        {on ? (
          <View
            style={{
              position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: 10,
              alignItems: 'center', justifyContent: 'center', backgroundColor: t.c.accent,
              borderWidth: 2, borderColor: t.c.surface,
            }}
          >
            <Check size={12 * t.iconScale} strokeWidth={3} color={t.c.onAccent} />
          </View>
        ) : null}
      </View>
      <Txt variant="caption" weight={on ? '600' : '400'} tabular>
        {item.name}
      </Txt>
    </Press>
  );
}
