import { Check, CheckCheck, Clock4, CornerUpRight, RotateCw } from 'lucide-react-native';
import type { ReactNode } from 'react';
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
  forwarded?: boolean;
  /** Set in a group, where each message says who wrote it. */
  from?: Face & { isAgent?: boolean };
  /** A picture sent with it, and its shape. */
  picture?: { alt: string; art: ReactNode; ratio: number };
  /** A shared post, which opens when tapped. */
  post?: { picture?: ReactNode; ratio?: number; author: Face & { isAgent?: boolean }; body: string; onPress?: () => void };
  /** In a channel reactions sit inside the bubble, beside the time. */
  inlineReactions?: boolean;
};

function Ticks({ state }: { state: Message['state'] }) {
  const t = useTheme();
  if (state === 'sending') return <Clock4 size={13 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} accessibilityLabel="Sending" />;
  if (state === 'sent') return <Check size={15 * t.iconScale} strokeWidth={2.2} color={t.c.textMuted} accessibilityLabel="Sent" />;
  if (state === 'read') return <CheckCheck size={15 * t.iconScale} strokeWidth={2.2} color={t.c.accent} accessibilityLabel="Read" />;
  return null;
}

function SharedPost({ post }: { post: NonNullable<Message['post']> }) {
  const t = useTheme();
  return (
    <Press
      label={`Open ${post.author.name}'s post`}
      onPress={post.onPress}
      style={{ width: 262, marginHorizontal: -6, marginBottom: 6, borderRadius: 13, overflow: 'hidden', backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line }}
    >
      {post.picture ? <View style={{ aspectRatio: post.ratio ?? 4 / 3 }}>{post.picture}</View> : null}
      <View style={{ paddingVertical: 8, paddingHorizontal: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Avatar name={post.author.name} face={post.author.face} uri={post.author.uri} size={20} />
          <Txt variant="footnote" weight="600">{post.author.name}</Txt>
          {post.author.isAgent ? <AgentLabel /> : null}
        </View>
        <Txt variant="subheadline" numberOfLines={3}>{post.body}</Txt>
      </View>
    </Press>
  );
}

function Inside({ message }: { message: Message }) {
  const t = useTheme();
  const { from, quote, removed, forwarded, picture, post } = message;
  return (
    <>
      {from ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <Txt variant="footnote" weight="600">{from.name}</Txt>
          {from.isAgent ? <AgentLabel /> : null}
        </View>
      ) : null}
      {forwarded && !removed ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 }}>
          <CornerUpRight size={13 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          <Txt variant="caption" tone="textMuted">Forwarded</Txt>
        </View>
      ) : null}
      {quote ? (
        <View style={{ backgroundColor: t.c.bg, borderRadius: 11, paddingVertical: 6, paddingHorizontal: 10, marginHorizontal: -4, marginBottom: 6 }}>
          <Txt variant="footnote" weight="600" tone="accent">{quote.name}</Txt>
          <Txt variant="footnote" numberOfLines={3}>{quote.body}</Txt>
        </View>
      ) : null}
      {picture ? (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={picture.alt}
          style={{ width: message.inlineReactions ? undefined : 262, aspectRatio: picture.ratio, marginHorizontal: -6, marginBottom: 6, borderRadius: 13, overflow: 'hidden' }}
        >
          {picture.art}
        </View>
      ) : null}
      {post ? <SharedPost post={post} /> : null}
      {removed || message.body ? <Txt tone={removed ? 'textMuted' : 'text'}>{removed ? 'Message removed' : message.body}</Txt> : null}
    </>
  );
}

/** `onRetry` is set when no reply came. */
export function MessageBubble({ message, onRetry, onLongPress }: { message: Message; onRetry?: () => void; onLongPress?: () => void }) {
  const t = useTheme();
  const { yours, from, reaction, inlineReactions } = message;
  const wide = !!(message.picture || message.post);
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', justifyContent: yours ? 'flex-end' : 'flex-start' }}>
        {from ? <Avatar name={from.name} face={from.face} uri={from.uri} size={32} /> : null}
        <Press
          accessible={false}
          onLongPress={onLongPress}
          delayLongPress={250}
          style={{
            // A channel's messages take the width, short of the right edge.
            ...(inlineReactions ? { flex: 1, marginRight: 28 } : { maxWidth: wide ? 278 : from ? 270 : 262 }),
            backgroundColor: yours ? t.c.accentSoft : t.c.surface,
            borderWidth: 1,
            borderColor: yours ? 'transparent' : t.c.line,
            borderRadius: 20,
            borderBottomRightRadius: yours ? 6 : 20,
            borderBottomLeftRadius: yours || inlineReactions ? 20 : 6,
            paddingTop: inlineReactions ? 10 : 8,
            paddingBottom: 7,
            paddingHorizontal: 14,
            marginBottom: reaction && !inlineReactions ? 14 : 0,
          }}
        >
          <Inside message={message} />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 1 }}>
            {reaction && inlineReactions ? <Txt variant="footnote" style={{ flex: 1, paddingRight: 12 }}>{reaction}</Txt> : null}
            <Txt variant="caption" tone="textMuted" tabular>{message.time}</Txt>
            <Ticks state={message.state} />
          </View>
          {reaction && !inlineReactions ? (
            <View style={{ position: 'absolute', left: 12, bottom: -15, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: 12, paddingVertical: 1, paddingHorizontal: 8 }}>
              <Txt variant="footnote">{reaction}</Txt>
            </View>
          ) : null}
        </Press>
      </View>
      {onRetry ? (
        <Press onPress={onRetry} style={{ minHeight: 48, flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-end' }}>
          <RotateCw size={15 * t.iconScale} strokeWidth={2} color={t.c.danger} />
          <Txt variant="footnote" weight="600" tone="danger">No reply. Tap to try again.</Txt>
        </Press>
      ) : null}
    </View>
  );
}
