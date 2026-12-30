import { CircleAlert, TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = {
  spent: number;
  limit: number;
  /** Words after the limit, such as "this month", "today" or "in January". */
  period: string;
  state: 'ok' | 'near' | 'reached';
  note: string;
};

export const money = (value: number) => `$${value.toFixed(2)}`;

export function BudgetMeter({ spent, limit, period, state, note }: Props) {
  const t = useTheme();
  const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 100;
  const Icon = state === 'near' ? TriangleAlert : state === 'reached' ? CircleAlert : null;
  const tone = state === 'near' ? 'warning' : state === 'reached' ? 'danger' : 'textMuted';
  return (
    <View accessible accessibilityLabel={`${money(spent)} of ${money(limit)} ${period}. ${note}`}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Txt variant="display" tabular style={{ letterSpacing: -0.8 }}>{money(spent)}</Txt>
        <Txt variant="subheadline" tone="textMuted">of {money(limit)} {period}</Txt>
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: t.c.line, marginVertical: 8 }}>
        <View style={{ width: `${percent}%`, height: 10, borderRadius: 5, backgroundColor: t.c.accent }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {Icon ? <Icon size={16 * t.iconScale} strokeWidth={1.75} color={t.c[tone]} /> : null}
        <Txt variant="footnote" tone={tone} style={{ flexShrink: 1 }}>{note}</Txt>
      </View>
    </View>
  );
}
