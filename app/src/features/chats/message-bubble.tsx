import { Check, CheckCheck, Clock4 } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Message = {
  body: string;
  time: string;
  yours?: boolean;
  state?: 'sending' | 'sent' | 'read';
  quote?: { name: string; body: string };
  reaction?: string;
  removed?: boolean;
  /** Set in a group, where each message says who wrote it. */
  from?: Face & { isAgent?: boolean };
};

function Ticks({ state }: { state: Message['state'] }) {
  const t = useTheme();
  if (state === 'sending') return <Clock4 size={13 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} accessibilityLabel="Sending" />;
  if (state === 'sent') return <Check size={15 * t.iconScale} strokeWidth={2.2} color={t.c.textMuted} accessibilityLabel="Sent" />;
  if (state === 'read') return <CheckCheck size={15 * t.iconScale} strokeWidth={2.2} color={t.c.accent} accessibilityLabel="Read" />;
  return null;
}

/** `onRetry` is set when no reply came. */
export function MessageBubble({ message, onRetry }: { message: Message; onRetry?: () => void }) {
  const t = useTheme();
  const { yours, from, quote, reaction, removed } = message;
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', justifyContent: yours ? 'flex-end' : 'flex-start' }}>
        {from ? <Avatar name={from.name} face={from.face} uri={from.uri} size={32} /> : null}
        <View
          style={{
            maxWidth: 262,
            backgroundColor: yours ? t.c.accentSoft : t.c.surface,
            borderWidth: 1,
            borderColor: yours ? 'transparent' : t.c.line,
            borderRadius: 20,
            borderBottomRightRadius: yours ? 6 : 20,
            borderBottomLeftRadius: yours ? 20 : 6,
            paddingTop: 8,
            paddingBottom: 7,
            paddingHorizontal: 14,
            marginBottom: reaction ? 14 : 0,
          }}
        >
          {from ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Txt variant="footnote" weight="600">{from.name}</Txt>
              {from.isAgent ? <AgentLabel /> : null}
            </View>
          ) : null}
          {quote ? (
            <View style={{ backgroundColor: t.c.bg, borderRadius: 11, paddingVertical: 6, paddingHorizontal: 10, marginHorizontal: -4, marginBottom: 6 }}>
              <Txt variant="footnote" weight="600" tone="accent">{quote.name}</Txt>
              <Txt variant="footnote">{quote.body}</Txt>
            </View>
          ) : null}
          <Txt tone={removed ? 'textMuted' : 'text'}>{removed ? 'Message removed' : message.body}</Txt>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 1 }}>
            <Txt variant="caption" tone="textMuted" tabular>{message.time}</Txt>
            <Ticks state={message.state} />
          </View>
          {reaction ? (
            <View style={{ position: 'absolute', left: 12, bottom: -15, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: 12, paddingVertical: 1, paddingHorizontal: 8 }}>
              <Txt variant="footnote">{reaction}</Txt>
            </View>
          ) : null}
        </View>
      </View>
      {onRetry ? (
        <Press onPress={onRetry} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-end' }}>
          <Txt variant="footnote" weight="600" tone="danger">No reply. Tap to try again.</Txt>
        </Press>
      ) : null}
    </View>
  );
}
