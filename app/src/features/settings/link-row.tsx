// A row that opens something. It has its own label, so a screen reader names it.
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = {
  title: string;
  value?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  danger?: boolean;
  onPress: () => void;
};

export function LinkRow({ title, value, leading, trailing, chevron, danger, onPress }: Props) {
  const t = useTheme();
  return (
    <Press
      label={title}
      onPress={onPress}
      style={{ minHeight: 52, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      {leading}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt tone={danger ? 'danger' : 'text'}>{title}</Txt>
      </View>
      {value ? <Txt tone="textMuted">{value}</Txt> : null}
      {trailing}
      {chevron ? <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} /> : null}
    </Press>
  );
}
