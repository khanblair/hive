import { View } from 'react-native';
import { Segmented } from '../../components/ui/segmented';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { label: string; options: readonly string[]; value: string; onChange: (value: string) => void };

/** One size choice, as a row inside a group. */
export function SizeSetting({ label, options, value, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: t.v(12), paddingLeft: 16, paddingRight: 14 }}>
      <Txt style={{ marginBottom: 2 }}>{label}</Txt>
      <Segmented options={options} value={value} onChange={onChange} />
    </View>
  );
}
