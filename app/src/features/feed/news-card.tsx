import { Newspaper } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type News = { source: string; time: string; title: string; art?: ReactNode };

/** `inset` keeps the words clear of something laid over the right edge. */
export function NewsCard({ source, time, title, art, onPress, inset = 14 }: News & { onPress?: () => void; inset?: number }) {
  const t = useTheme();
  return (
    <Press
      accessibilityRole="link"
      label={`${source}: ${title}`}
      onPress={onPress}
      style={{ marginTop: 10, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, overflow: 'hidden', backgroundColor: t.c.surface }}
    >
      {art ? <View style={{ height: 128 }}>{art}</View> : null}
      <View style={{ paddingTop: 10, paddingLeft: 14, paddingRight: inset, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Newspaper size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          <Txt variant="footnote" weight="500" tone="textMuted" style={{ flexShrink: 1 }} numberOfLines={1}>{source}</Txt>
          <Txt variant="caption" tone="textMuted" tabular style={{ marginLeft: 'auto' }}>{time}</Txt>
        </View>
        <Txt variant="subheadline" weight="600" style={{ marginTop: 3 }}>{title}</Txt>
      </View>
    </Press>
  );
}
