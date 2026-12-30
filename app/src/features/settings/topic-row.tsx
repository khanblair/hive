import { ChevronRight, TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = {
  name: string;
  sources: string;
  on: boolean;
  failing?: boolean;
  onChange: (on: boolean) => void;
  /** Opens the topic's sources. Only the Hive owner gets this. */
  onOpen?: () => void;
};

export function TopicRow({ name, sources, on, failing, onChange, onOpen }: Props) {
  const t = useTheme();
  const text = (
    <>
      <Txt>{name}</Txt>
      {failing ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <TriangleAlert size={14 * t.iconScale} strokeWidth={1.75} color={t.c.warning} />
          <Txt variant="footnote" tone="warning">No source is working</Txt>
        </View>
      ) : (
        <Txt variant="footnote" tone="textMuted">{sources}</Txt>
      )}
    </>
  );
  const height = onOpen ? 64 : failing ? 60 : 52;
  return (
    <View style={{ minHeight: height, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}>
      {onOpen ? (
        <Press onPress={onOpen} label={`${name} sources`} style={{ flex: 1, minWidth: 0, minHeight: 46, justifyContent: 'center' }}>
          {text}
        </Press>
      ) : (
        <View style={{ flex: 1, minWidth: 0 }}>{text}</View>
      )}
      <Switch label={name} value={on} onChange={onChange} />
      {onOpen ? (
        <Press onPress={onOpen} label={`Open ${name}`} style={{ minHeight: 46, justifyContent: 'center' }}>
          <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
        </Press>
      ) : null}
    </View>
  );
}
