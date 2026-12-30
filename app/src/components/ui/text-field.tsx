import { CircleCheck, Eye, EyeOff } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { maxTextScale, type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';
import { FieldError } from './field-error';
import { IconButton } from './icon-button';
import { Txt } from './text';

type Props = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  error?: string | null;
  /** Good news under the field, shown when there is no error. */
  note?: string | null;
  secure?: boolean;
  /** Something to press at the end of the field. */
  trailing?: ReactNode;
  minHeight?: number;
  /** Space above and below the text of a multiline field. */
  padY?: number;
};

export function TextField({ label, error, note, secure, trailing, multiline, minHeight = 48, padY = 10, onFocus, onBlur, ...input }: Props) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const borderColor = error ? t.c.danger : focused ? t.c.accent : t.c.control;

  return (
    <View>
      <View style={{ paddingHorizontal: 4, paddingBottom: 5 }}>
        <Txt variant="footnote" weight="500" tone="textMuted">
          {label}
        </Txt>
      </View>
      <View
        style={{
          minHeight,
          borderWidth: focused || error ? 2 : 1,
          borderColor,
          borderRadius: t.corner.input,
          backgroundColor: t.c.surface,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: multiline ? 'stretch' : 'center',
          gap: 8,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          secureTextEntry={secure && !shown}
          multiline={multiline}
          maxFontSizeMultiplier={maxTextScale / t.textSize}
          cursorColor={t.c.accent}
          selectionColor={t.c.accentSoft}
          placeholderTextColor={t.c.textMuted}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={{
            flex: 1,
            ...t.face('400'),
            fontSize: type.body.size * t.textSize,
            lineHeight: multiline ? type.body.line * t.textSize : undefined,
            color: t.c.text,
            padding: 0,
            paddingVertical: multiline ? padY - (focused || error ? 1 : 0) : 0,
            textAlignVertical: multiline ? 'top' : 'center',
            includeFontPadding: false,
          }}
          {...input}
        />
        {trailing}
        {secure ? (
          <View style={{ marginRight: -14 }}>
            <IconButton
              icon={shown ? EyeOff : Eye}
              label={shown ? 'Hide password' : 'Show password'}
              size={20}
              color={t.c.textMuted}
              onPress={() => setShown(!shown)}
            />
          </View>
        ) : null}
      </View>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : note ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 5, paddingHorizontal: 4 }}>
          <CircleCheck size={16} strokeWidth={1.75} color={t.c.success} />
          <Txt variant="footnote" tone="success" style={{ flex: 1 }}>
            {note}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}
