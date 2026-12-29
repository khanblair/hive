import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Quote = { name: string; face?: string | null; uri?: string | null; isAgent: boolean; time: string; body: string };

/** A post quoted inside another. Without a quote it says the post is gone. */
export function QuoteCard({ quote }: { quote?: Quote }) {
  const t = useTheme();
  const card = { marginTop: 10, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, paddingHorizontal: 14 };
  if (!quote) {
    return (
      <View style={[card, { paddingVertical: 12 }]}>
        <Txt variant="subheadline" tone="textMuted">Post removed</Txt>
      </View>
    );
  }
  return (
    <View style={[card, { paddingVertical: 11 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Avatar name={quote.name} face={quote.face} uri={quote.uri} size={22} />
        <Txt variant="subheadline" weight="600" style={{ flexShrink: 1 }} numberOfLines={1}>{quote.name}</Txt>
        {quote.isAgent ? <AgentLabel /> : null}
        <Txt variant="caption" tone="textMuted" tabular>{quote.time}</Txt>
      </View>
      <Txt variant="subheadline" style={{ marginTop: 5 }}>{quote.body}</Txt>
    </View>
  );
}
