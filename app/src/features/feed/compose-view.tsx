import { ChartBarBig, Image as ImageIcon, Sparkles } from 'lucide-react-native';
import { TextInput, View } from 'react-native';
import { Avatar, type AvatarProps } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { FieldError } from '../../components/ui/field-error';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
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
  mentions?: React.ReactNode;
  /** Picture, poll, Improve and Story, on the design board until they are built. */
  tools?: boolean;
};

const titles = { new: 'New post', quote: 'Quote', edit: 'Edit post' };

function Tools() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: -12, marginRight: -10, marginTop: -6 }}>
      <IconButton icon={ImageIcon} label="Add a picture" />
      <IconButton icon={ChartBarBig} label="Add a poll" />
      <Press label="Improve" style={{ minHeight: 48, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Sparkles size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
        <Txt variant="subheadline" weight="600" tone="accent">Improve</Txt>
      </Press>
      <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8 }}>
        <Txt variant="subheadline" tone="textMuted">Story</Txt>
        <View style={{ minHeight: 48, justifyContent: 'center' }}>
          <Switch label="Post as a story, off" value={false} onChange={() => {}} />
        </View>
      </View>
    </View>
  );
}

export function ComposeView({ mode, me, value, onChange, onCancel, onPost, sending, error, quote, mentions, tools }: Props) {
  const t = useTheme();
  const footer = tools ? (
    <Tools />
  ) : mentions ? (
    mentions
  ) : mode === 'edit' ? (
    <Txt variant="footnote" tone="textMuted" style={{ paddingBottom: 4 }}>It will say &quot;edited&quot; next to the time.</Txt>
  ) : undefined;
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
            <Button label={mode === 'edit' ? 'Save' : 'Post'} busy={sending} disabled={!value.trim()} onPress={onPost} style={{ minHeight: 36, paddingHorizontal: 16 }} />
          </View>
        ),
      }}
      footer={footer}
    >
      <View style={{ flexDirection: 'row', gap: 12, paddingTop: 16, paddingHorizontal: 16 }}>
        <Avatar {...me} size={40} />
        <View style={{ flex: 1, minWidth: 0, paddingTop: 8 }}>
          <TextInput
            accessibilityLabel={titles[mode]}
            autoFocus
            multiline
            editable={!sending}
            maxLength={2000}
            value={value}
            onChangeText={onChange}
            placeholder="What is going on?"
            placeholderTextColor={t.c.textMuted}
            cursorColor={t.c.accent}
            style={{ ...t.face('400'), fontSize: 17 * t.textSize, lineHeight: 22 * t.textSize, color: sending ? t.c.textMuted : t.c.text, padding: 0, textAlignVertical: 'top', includeFontPadding: false }}
          />
          {error ? <View style={{ marginTop: 8 }}><FieldError>{error}</FieldError></View> : null}
          {quote !== undefined ? <View style={{ marginTop: 4 }}><QuoteCard quote={quote ?? undefined} /></View> : null}
        </View>
      </View>
    </Screen>
  );
}
