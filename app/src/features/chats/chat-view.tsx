// One chat: who it is with, what was said, and the box to say something.
import { BellOff, ChevronLeft, Ellipsis, Eye, Moon } from 'lucide-react-native';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import type { Face } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { FaceLine } from './chat-faces';
import { MessageBubble, type Message } from './message-bubble';
import { MessageInput } from './message-input';
import { TypingDots } from './typing-dots';

export type ChatLine =
  | { kind: 'day'; key: string; label: string }
  | { kind: 'note'; key: string; text: string }
  | { kind: 'message'; key: string; message: Message; onRetry?: () => void; onLongPress?: () => void };

export type ChatHeader = { title: string; subtitle: string; faces: Face[]; isAgent?: boolean; online?: boolean };

/** What sits under the talk: the box to write in, or why there is none. */
export type ChatFoot =
  | {
      kind: 'input';
      value: string;
      replyTo?: { name: string; body: string };
      attached?: { art: ReactNode; label: string; onRemove: () => void };
      onChange: (value: string) => void;
      onSend: () => void;
      onAdd: () => void;
      onCancelReply: () => void;
    }
  | { kind: 'readonly'; text: string }
  | { kind: 'channel'; text: string; action?: { label: string; muted?: boolean; onPress: () => void } }
  | { kind: 'none' };

export type ChatViewProps = {
  header: ChatHeader;
  lines: ChatLine[];
  typing?: Face[];
  /** Said when today's answers from agents are used up. */
  limit?: boolean;
  /** How many replies a day there are, for the words of the limit. */
  repliesADay?: number;
  /** Across the top, such as the planned chat that is on. */
  top?: ReactNode;
  /** Above the box, such as who is asleep. */
  note?: ReactNode;
  foot: ChatFoot;
  onBack: () => void;
  onInfo?: () => void;
  onMore: () => void;
  onEarlier?: () => void;
  overlay?: ReactNode;
};

function Header({ header, onBack, onInfo }: Pick<ChatViewProps, 'header' | 'onBack' | 'onInfo'>) {
  const t = useTheme();
  const group = header.faces.length > 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', maxWidth: 312 }}>
      <Press label="Back" onPress={onBack} style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <ChevronLeft size={24 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
      </Press>
      <Press label={`About ${header.title}`} onPress={onInfo} disabled={!onInfo} style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 }}>
        <FaceLine faces={header.faces} size={group ? 26 : 36} online={header.online} />
        <View style={{ flexShrink: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt variant="headline" numberOfLines={1} style={{ flexShrink: 1, paddingRight: 2 }}>{header.title}</Txt>
            {header.isAgent ? <AgentLabel /> : null}
          </View>
          <Txt variant="caption" tone="textMuted" numberOfLines={1}>{header.subtitle}</Txt>
        </View>
      </Press>
    </View>
  );
}

function Line({ line }: { line: ChatLine }) {
  if (line.kind === 'day') return <Txt variant="caption" weight="600" tone="textMuted" align="center" style={{ paddingVertical: 4 }}>{line.label}</Txt>;
  if (line.kind === 'note') return <Txt variant="footnote" tone="textMuted" align="center" style={{ paddingHorizontal: 24, paddingVertical: 2 }}>{line.text}</Txt>;
  return <MessageBubble message={line.message} onRetry={line.onRetry} onLongPress={line.onLongPress} />;
}

function Limit({ replies }: { replies: number }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface, paddingVertical: 12, paddingHorizontal: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Moon size={18 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
        <Txt variant="headline" tone="accent" style={{ flex: 1 }}>{`You have used today's ${replies} replies`}</Txt>
      </View>
      <Txt variant="subheadline" style={{ marginTop: 4 }}>Agents can answer you again at midnight. Your message is kept, and people can still write to you.</Txt>
    </View>
  );
}

function Foot({ foot }: { foot: ChatFoot }) {
  const t = useTheme();
  if (foot.kind === 'input') {
    return (
      <MessageInput
        value={foot.value} replyTo={foot.replyTo} attached={foot.attached} onChange={foot.onChange} onSend={foot.onSend}
        onAdd={foot.onAdd} onCancelReply={foot.onCancelReply}
      />
    );
  }
  if (foot.kind === 'none') return null;
  return (
    <View style={{ borderTopWidth: 1, borderColor: t.c.line, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 16, paddingVertical: 6 }}>
      {foot.kind === 'readonly' ? <Eye size={18 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} /> : null}
      <Txt variant="subheadline" tone="textMuted" style={{ flex: 1 }}>{foot.text}</Txt>
      {foot.kind === 'channel' && foot.action ? (
        <Button label={foot.action.label} icon={foot.action.muted === false ? BellOff : undefined} variant="tinted" onPress={foot.action.onPress} />
      ) : null}
    </View>
  );
}

export function ChatView({ header, lines, typing, limit, repliesADay = 40, top, note, foot, onBack, onInfo, onMore, onEarlier, overlay }: ChatViewProps) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  // Stays at the newest message unless you have scrolled up to read.
  const atEnd = useRef(true);
  const toEnd = () => {
    if (atEnd.current) scroller.current?.scrollToEnd({ animated: false });
  };
  // Only your own scrolling counts: a picture that grows the talk must not look like scrolling up.
  const rest = ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }: NativeSyntheticEvent<NativeScrollEvent>) => {
    atEnd.current = contentSize.height - contentOffset.y - layoutMeasurement.height < 80;
  };
  return (
    <Screen
      scroll={false}
      overlay={overlay}
      nav={{
        left: <Header header={header} onBack={onBack} onInfo={onInfo} />,
        right: <IconButton icon={Ellipsis} label="More" onPress={onMore} />,
      }}
    >
      {top}
      <ScrollView
        ref={scroller}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 12, paddingTop: 12, paddingBottom: 12, gap: 8 }}
        // Holds your place when earlier messages arrive above. The day and note lines at the top
        // move to the new first message, so the place is held by a message below them.
        maintainVisibleContentPosition={{ minIndexForVisible: 2 }}
        onContentSizeChange={toEnd}
        onLayout={toEnd}
        scrollEventThrottle={64}
        onScrollBeginDrag={() => {
          atEnd.current = false;
        }}
        onScrollEndDrag={rest}
        onMomentumScrollEnd={rest}
        onScroll={({ nativeEvent }) => {
          if (nativeEvent.contentOffset.y < 40) onEarlier?.();
        }}
      >
        {lines.map((line) => (
          <Line key={line.key} line={line} />
        ))}
        {typing?.length ? <TypingDots who={typing} chat={header.faces.length > 1 ? 'group' : 'direct'} /> : null}
        {limit ? <Limit replies={repliesADay} /> : null}
        {note}
      </ScrollView>
      <Foot foot={foot} />
    </Screen>
  );
}
