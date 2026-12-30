// One planned chat in a list: its name, when it runs and who talks. A paused chat says Paused instead.
import { ChevronRight, Pause } from 'lucide-react-native';
import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type PlannedItem = { id: string; title: string; sub: string; paused: boolean; faces: Face[] };

type Props = Omit<PlannedItem, 'id'> & { onPress?: () => void };

export function PlannedChatRow({ title, sub, paused, faces, onPress }: Props) {
  const t = useTheme();
  return (
    <Press
      label={paused ? `${title}, paused` : title}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(12), paddingLeft: 16, paddingRight: 14 }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt weight="600">{title}</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          {paused ? <Pause size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} /> : null}
          <Txt variant="footnote" tone="textMuted">
            {paused ? 'Paused' : sub}
          </Txt>
        </View>
        <View style={{ marginTop: 8 }}>
          <AvatarStack faces={faces} size={28} ring={t.c.surface} />
        </View>
      </View>
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}
