// Says that agents are asleep. On Home it is a banner. In a chat it is one quiet line. The words come in as props.
import { Moon } from 'lucide-react-native';
import { View } from 'react-native';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { where: 'home' | 'chat'; title: string; detail?: string };

export function AsleepNotice({ where, title, detail }: Props) {
  const t = useTheme();
  const icon = <Moon size={(where === 'home' ? 20 : 18) * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />;
  if (where === 'chat') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 4 }}>
        {icon}
        <Txt variant="footnote" tone="textMuted">
          {title}
        </Txt>
      </View>
    );
  }
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(12), paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line, backgroundColor: t.c.surface }}
    >
      {icon}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="headline">{title}</Txt>
        {detail ? (
          <Txt variant="subheadline" tone="textMuted">
            {detail}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}
