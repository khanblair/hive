import { BlurView } from 'expo-blur';
import { createContext, useContext, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';

export const BlurTarget = createContext<RefObject<ComponentRef<typeof View> | null> | null>(null);

type Props = { children: ReactNode; opacity: number; style?: StyleProp<ViewStyle>; line: 'top' | 'bottom' };

/** The translucent, blurred surface behind title, tab and action bars. */
export function Glass({ children, opacity, style, line }: Props) {
  const t = useTheme();
  const target = useContext(BlurTarget);
  // Android's blur is much weaker than the board's 22px, so the colour layer is a little denser.
  const alpha = Math.round(Math.min(1, opacity + 0.1) * 255).toString(16).padStart(2, '0');
  const edge = line === 'top' ? { borderTopWidth: 1 } : { borderBottomWidth: 1 };
  return (
    <View style={[edge, { borderColor: t.c.line }, style]}>
      <BlurView
        blurTarget={target ?? undefined}
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={100}
        blurReductionFactor={1}
        tint={t.dark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: `${t.c.bg}${alpha}` }]} />
      {children}
    </View>
  );
}
