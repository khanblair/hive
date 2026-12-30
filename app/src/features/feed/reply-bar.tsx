import { ArrowUp } from 'lucide-react-native';
import { TextInput, View } from 'react-native';
import { Avatar, type AvatarProps } from '../../components/ui/avatar';
import { FieldError } from '../../components/ui/field-error';
import { Press } from '../../components/ui/press';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

export type ReplyProps = {
  me: Pick<AvatarProps, 'name' | 'face' | 'uri'>;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  sending?: boolean;
  error?: string | null;
  autoFocus?: boolean;
};

export function ReplyBar({ me, placeholder, value, onChange, onSend, sending, error, autoFocus }: ReplyProps) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {error ? <FieldError>{error}</FieldError> : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
        <View style={{ height: 48, justifyContent: 'center' }}>
          <Avatar {...me} size={32} />
        </View>
        <TextInput
          accessibilityLabel={placeholder}
          autoFocus={autoFocus}
          multiline
          editable={!sending}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={t.c.textMuted}
          cursorColor={t.c.accent}
          style={{
            flex: 1, minHeight: 48, maxHeight: 120, borderWidth: 1, borderColor: t.c.control, borderRadius: 24, backgroundColor: t.c.surface,
            paddingVertical: 12, paddingHorizontal: 16, ...t.face('400'), fontSize: type.body.size * t.textSize, lineHeight: type.body.line * t.textSize,
            color: sending ? t.c.textMuted : t.c.text, includeFontPadding: false,
          }}
        />
        {value.trim() ? (
          <Press
            label="Send reply"
            haptic
            disabled={sending}
            onPress={onSend}
            style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center', opacity: sending ? 0.62 : 1 }}
          >
            <ArrowUp size={22} strokeWidth={2} color={t.c.onAccent} />
          </Press>
        ) : null}
      </View>
    </View>
  );
}
