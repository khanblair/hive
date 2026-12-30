import { Plus, SendHorizontal, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { TextInput, View } from 'react-native';
import { IconButton } from '../../components/ui/icon-button';
import { Txt } from '../../components/ui/text';
import { maxTextScale, type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

type Props = {
  value: string;
  replyTo?: { name: string; body: string };
  /** A picture waiting to be sent with it. */
  attached?: { art: ReactNode; label: string; onRemove: () => void };
  onChange: (value: string) => void;
  onSend: () => void;
  onAdd: () => void;
  onCancelReply?: () => void;
};

export function MessageInput({ value, replyTo, attached, onChange, onSend, onAdd, onCancelReply }: Props) {
  const t = useTheme();
  const empty = !value.trim() && !attached;
  return (
    <View style={{ backgroundColor: t.c.bg, borderTopWidth: 1, borderColor: t.c.line }}>
      {replyTo ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, paddingRight: 4, paddingLeft: 16 }}>
          <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, backgroundColor: t.c.accent }} />
          <View style={{ flex: 1 }}>
            <Txt variant="footnote" weight="600" tone="accent">{replyTo.name}</Txt>
            <Txt variant="footnote" tone="textMuted" numberOfLines={1}>{replyTo.body}</Txt>
          </View>
          <IconButton icon={X} label="Cancel reply" size={20} color={t.c.textMuted} onPress={onCancelReply} />
        </View>
      ) : null}
      {attached ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, paddingRight: 4, paddingLeft: 16 }}>
          <View style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden' }}>{attached.art}</View>
          <Txt variant="footnote" tone="textMuted" numberOfLines={2} style={{ flex: 1 }}>{attached.label}</Txt>
          <IconButton icon={X} label="Remove the picture" size={20} color={t.c.textMuted} onPress={attached.onRemove} />
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingVertical: 6, paddingHorizontal: 4 }}>
        <IconButton icon={Plus} label="Add a picture or post" onPress={onAdd} />
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="Message"
          placeholderTextColor={t.c.textMuted}
          accessibilityLabel="Message"
          multiline
          maxFontSizeMultiplier={maxTextScale / t.textSize}
          style={{
            flex: 1, minHeight: 44, maxHeight: 132, marginVertical: 2,
            borderWidth: 1, borderColor: t.c.control, borderRadius: 22, backgroundColor: t.c.surface,
            paddingVertical: 10, paddingHorizontal: 16, includeFontPadding: false,
            ...t.face('400'), fontSize: type.body.size * t.textSize, lineHeight: type.body.line * t.textSize, color: t.c.text,
          }}
        />
        <IconButton icon={SendHorizontal} label="Send" color={empty ? t.c.control : t.c.accent} onPress={empty ? undefined : onSend} />
      </View>
    </View>
  );
}
