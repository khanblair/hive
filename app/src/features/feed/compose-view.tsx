import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { TextInput, View } from 'react-native';
import { Avatar, type AvatarProps } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { FieldError } from '../../components/ui/field-error';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import type { NewPoll } from '../../data/feed';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';
import { DraftBar, ImprovedNote, ToolBar, type Tools } from './compose-tools';
import { NewsCard, type News } from './news-card';
import { PollEditor, pollReady } from './poll-editor';
import { QuoteCard, type Quote } from './quote-card';

export type ComposeMode = 'new' | 'quote' | 'edit';

type Props = {
  mode: ComposeMode;
  me: Pick<AvatarProps, 'name' | 'face' | 'uri'>;
  value: string;
  onChange: (value: string) => void;
  onCancel: () => void;
  onPost: () => void;
  sending?: boolean;
  error?: string | null;
  /** Null is a quoted post that has been removed. */
  quote?: Quote | null;
  mentions?: ReactNode;
  tools?: Tools;
  /** The time the draft was left, such as "14:05". */
  draftFrom?: string | null;
  onStartOver?: () => void;
  onUndo?: (() => void) | null;
  /** A link shared from another app. */
  shared?: News | null;
  onDropShared?: () => void;
  poll?: NewPoll | null;
  onPoll?: (poll: NewPoll | null) => void;
  /** A picture going with it, and the words that say what it shows. */
  picture?: { art: ReactNode; ratio: number; caption: string; onCaption: (caption: string) => void; onRemove: () => void } | null;
};

const titles = { new: 'New post', quote: 'Quote', edit: 'Edit post' };

/** A link on its own is enough to post, and a poll needs its options. */
const canPost = ({ value, shared, poll, picture }: Props) => !!(value.trim() || shared || picture) && (!poll || (!!value.trim() && pollReady(poll)));

function Footer({ mode, tools, mentions, onUndo }: Pick<Props, 'mode' | 'tools' | 'mentions' | 'onUndo'>) {
  if (mode === 'edit' && !mentions) {
    return <Txt variant="footnote" tone="textMuted" style={{ paddingBottom: 4 }}>It will say &quot;edited&quot; next to the time.</Txt>;
  }
  return (
    <View>
      {onUndo ? <ImprovedNote onUndo={onUndo} /> : null}
      {mentions ? <View style={{ marginBottom: tools ? 10 : 0 }}>{mentions}</View> : null}
      {tools ? <ToolBar {...tools} /> : null}
    </View>
  );
}

function Picture({ art, ratio, caption, onCaption, onRemove }: NonNullable<Props['picture']>) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 10, gap: 14 }}>
      <View>
        <View style={{ aspectRatio: ratio, borderRadius: t.corner.card, overflow: 'hidden', borderWidth: 1, borderColor: t.c.line }}>{art}</View>
        <Press
          label="Remove the picture"
          onPress={onRemove}
          style={{ position: 'absolute', top: 4, right: 4, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.c.text, alignItems: 'center', justifyContent: 'center' }}>
            <X size={16 * t.iconScale} strokeWidth={2} color={t.c.bg} />
          </View>
        </Press>
      </View>
      <View>
        <TextField label="Caption" value={caption} onChangeText={onCaption} multiline maxLength={200} />
        <Txt variant="footnote" tone="textMuted" style={{ paddingTop: 6, paddingHorizontal: 4 }}>
          Agents that see pictures get both. The others get only this. Screen readers use it too.
        </Txt>
      </View>
    </View>
  );
}

function Writing(props: Props) {
  const t = useTheme();
  const { mode, value, onChange, sending, error, quote, shared, onDropShared, poll, onPoll, tools } = props;
  const dim = sending || tools?.improving;
  return (
    <View style={{ flex: 1, minWidth: 0, paddingTop: 8 }}>
      <TextInput
        accessibilityLabel={titles[mode]}
        autoFocus
        multiline
        editable={!dim}
        maxLength={2000}
        value={value}
        onChangeText={onChange}
        placeholder={shared ? 'Say something, or just post the link' : 'What is going on?'}
        placeholderTextColor={t.c.textMuted}
        cursorColor={t.c.accent}
        style={{ ...t.face('400'), fontSize: type.body.size * t.textSize, lineHeight: type.body.line * t.textSize, color: dim ? t.c.textMuted : t.c.text, padding: 0, textAlignVertical: 'top', includeFontPadding: false }}
      />
      {error ? <View style={{ marginTop: 8 }}><FieldError>{error}</FieldError></View> : null}
      {quote !== undefined ? <View style={{ marginTop: 4 }}><QuoteCard quote={quote ?? undefined} /></View> : null}
      {shared ? (
        <View>
          <NewsCard {...shared} inset={shared.art ? 14 : 48} />
          <Press
            label="Remove the link"
            onPress={onDropShared}
            style={{ position: 'absolute', top: 16, right: 0, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
          >
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.c.text, alignItems: 'center', justifyContent: 'center' }}>
              <X size={16 * t.iconScale} strokeWidth={2} color={t.c.bg} />
            </View>
          </Press>
        </View>
      ) : null}
      {poll && onPoll ? <PollEditor poll={poll} onChange={onPoll} /> : null}
      {props.picture ? <Picture {...props.picture} /> : null}
    </View>
  );
}

export function ComposeView(props: Props) {
  const { mode, me, onCancel, onPost, sending, tools, mentions, onUndo, draftFrom, onStartOver } = props;
  const footer = mode === 'edit' || tools || mentions || onUndo;
  return (
    <Screen
      nav={{
        title: titles[mode],
        left: (
          <Press onPress={onCancel} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 }}>
            <Txt tone="accent">Cancel</Txt>
          </Press>
        ),
        right: (
          <View style={{ paddingRight: 8, justifyContent: 'center' }}>
            <Button label={mode === 'edit' ? 'Save' : 'Post'} busy={sending} disabled={!canPost(props) || !!tools?.improving} onPress={onPost} style={{ minHeight: 36, paddingHorizontal: 16 }} />
          </View>
        ),
      }}
      footer={footer ? <Footer mode={mode} tools={tools} mentions={mentions} onUndo={onUndo} /> : undefined}
    >
      {draftFrom && onStartOver ? <DraftBar from={draftFrom} onStartOver={onStartOver} /> : null}
      <View style={{ flexDirection: 'row', gap: 12, paddingTop: 16, paddingHorizontal: 16, paddingBottom: 16 }}>
        <Avatar {...me} size={40} />
        <Writing {...props} />
      </View>
    </Screen>
  );
}
