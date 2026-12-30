// A member or a chat in a list you choose from.
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import type { Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { FaceLine, FacePair } from './chat-faces';

export type Pick = { id: string; name: string; faces: Face[]; isAgent?: boolean; online?: boolean; sub?: string };

/** `chosen` is left out where a tap acts at once. */
export function PickRow({ pick, chosen, onPress }: { pick: Pick; chosen?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={pick.name}
      accessibilityState={{ selected: !!chosen }}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingVertical: t.v(8) }}
    >
      <View style={{ width: 44, alignItems: 'center' }}>
        {pick.faces.length > 1 ? <FacePair faces={pick.faces} size={44} /> : <FaceLine faces={pick.faces} size={44} online={pick.online} />}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Txt variant="headline" numberOfLines={2} style={{ flexShrink: 1 }}>{pick.name}</Txt>
          {pick.isAgent ? <AgentLabel /> : null}
        </View>
        {pick.sub ? <Txt variant="footnote" tone="textMuted" numberOfLines={1}>{pick.sub}</Txt> : null}
      </View>
      {chosen === undefined ? null : (
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: chosen ? 0 : 1.5, borderColor: t.c.control, backgroundColor: chosen ? t.c.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {chosen ? <Check size={14} strokeWidth={3} color={t.c.onAccent} /> : null}
        </View>
      )}
    </Press>
  );
}
