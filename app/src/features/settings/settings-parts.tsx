// Small pieces shared by the settings pages: a labelled group, an icon row and a choice row.
import { Check, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

/** A gap, then an optional label over a group of rows. */
export function Section({ label, children }: { label?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: t.v(16) }}>
      {label ? <GroupLabel>{label}</GroupLabel> : null}
      <Group>{children}</Group>
    </View>
  );
}

type IconRowProps = { icon: LucideIcon; title: string; value?: string; onPress?: () => void };

/** A settings row with its icon. The chevron shows only when the row has an action. */
export function IconRow({ icon: Icon, title, value, onPress }: IconRowProps) {
  const t = useTheme();
  return (
    <Row
      title={title}
      value={value}
      chevron={onPress !== undefined}
      onPress={onPress}
      leading={<Icon size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />}
    />
  );
}

type ChoiceProps = { title: string; sub?: string; selected: boolean; onPress: () => void };

/** One pick out of a short list. The chosen one shows a tick. */
export function ChoiceRow({ title, sub, selected, onPress }: ChoiceProps) {
  const t = useTheme();
  return (
    <Press
      label={title}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{ minHeight: 52, paddingVertical: t.v(10), paddingLeft: 16, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt>{title}</Txt>
        {sub ? <Txt variant="footnote" tone="textMuted">{sub}</Txt> : null}
      </View>
      {selected ? <Check size={18 * t.iconScale} strokeWidth={2} color={t.c.accent} /> : null}
    </Press>
  );
}
