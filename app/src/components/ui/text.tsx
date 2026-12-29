import { Text, type TextProps, type TextStyle } from 'react-native';
import type { ColorName } from '../../theme/palettes';
import { maxTextScale, minTextSize, type, type TypeName, type Weight } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

export type TxtProps = TextProps & {
  variant?: TypeName;
  weight?: Weight;
  tone?: ColorName;
  color?: string;
  /** Size and line height in dp for the few places that sit between two type steps. */
  size?: number;
  line?: number;
  align?: TextStyle['textAlign'];
  /** Digits of equal width, for counts and times. */
  tabular?: boolean;
};

export function Txt({ variant = 'body', weight, tone = 'text', color, size, line, align, tabular, style, ...rest }: TxtProps) {
  const t = useTheme();
  const step = type[variant];
  const px = size ?? step.size;
  return (
    <Text
      maxFontSizeMultiplier={maxTextScale / t.textSize}
      // Android rebalances lines by default. The design board fills each line first.
      textBreakStrategy="simple"
      style={[
        {
          ...t.face(weight ?? step.weight, step.title),
          fontSize: Math.max(minTextSize, px * t.textSize),
          lineHeight: (line ?? step.line) * t.textSize,
          letterSpacing: step.spacing * px * t.textSize,
          color: color ?? t.c[tone],
          textAlign: align,
          includeFontPadding: false,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}
