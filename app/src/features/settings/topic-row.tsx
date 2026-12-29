import { TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { name: string; sources: string; on: boolean; failing?: boolean; onChange: (on: boolean) => void };

export function TopicRow({ name, sources, on, failing, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={{ minHeight: failing ? 60 : 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt>{name}</Txt>
        {failing ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <TriangleAlert size={14 * t.textSize} strokeWidth={1.75} color={t.c.warning} />
            <Txt variant="footnote" tone="warning">No source is working</Txt>
          </View>
        ) : (
          <Txt variant="footnote" tone="textMuted">{sources}</Txt>
        )}
      </View>
      <Switch label={name} value={on} onChange={onChange} />
    </View>
  );
}
