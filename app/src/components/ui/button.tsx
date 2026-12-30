import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

export type ButtonVariant = 'filled' | 'tinted' | 'plain' | 'outline' | 'danger';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  iconSize?: number;
  disabled?: boolean;
  busy?: boolean;
  /** While busy, a spinner and this in place of the label. */
  busyLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'filled', icon: Icon, iconSize = 18, disabled, busy, busyLabel, style }: Props) {
  const t = useTheme();
  const looks = {
    filled: { bg: t.c.accent, fg: t.c.onAccent, pad: 18 },
    tinted: { bg: t.c.accentSoft, fg: t.c.accent, pad: 18 },
    plain: { bg: 'transparent', fg: t.c.accent, pad: 12 },
    outline: { bg: t.c.surface, fg: t.c.text, pad: 18 },
    danger: { bg: 'transparent', fg: t.c.danger, pad: 12 },
  }[variant];
  const bg = disabled ? t.c.tile : looks.bg;
  const fg = disabled ? t.c.textMuted : looks.fg;
  const waiting = busy && busyLabel;
  const text = waiting ? busyLabel : label;

  return (
    <Press
      label={text}
      onPress={onPress}
      disabled={disabled || busy}
      haptic={variant === 'filled'}
      style={[
        {
          minHeight: t.buttonSize,
          paddingHorizontal: looks.pad,
          borderRadius: t.corner.button,
          backgroundColor: bg,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: t.c.control,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: busy && !waiting ? 0.62 : 1,
        },
        style,
      ]}
    >
      {waiting ? <ActivityIndicator size={18} color={fg} /> : null}
      {Icon && !waiting ? <Icon size={iconSize * t.iconScale} strokeWidth={1.75} color={fg} /> : null}
      <Txt variant="subheadline" weight="600" color={fg} numberOfLines={1}>
        {text}
      </Txt>
    </Press>
  );
}
