import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/theme';

export type MotionKind = 'pop' | 'fromLeft' | 'fromRight' | 'up';

const cycle = 7000;

/** The board's intro loop: rest for most of 7 seconds, leave, then come back. */
export function Loop({ kind, delay = 0, style, children }: { kind: MotionKind; delay?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const t = useTheme();
  const at = useSharedValue(0);

  useEffect(() => {
    if (t.reduceMotion) {
      at.value = 0;
      return;
    }
    at.value = withDelay(delay, withRepeat(withTiming(1, { duration: cycle, easing: Easing.linear }), -1, false));
  }, [t.reduceMotion, delay, at]);

  const moving = useAnimatedStyle(() => {
    const p = at.value;
    const opacity = interpolate(p, [0, 0.88, 0.915, 0.92, 1], [1, 1, 0, 0, 1]);
    if (kind === 'pop') {
      return { opacity, transform: [{ scale: interpolate(p, [0, 0.88, 0.91, 0.92, 0.97, 1], [1, 1, 0.4, 0.4, 1.08, 1]) }] };
    }
    const away = interpolate(p, [0, 0.88, 0.91, 0.92, 1], [0, 0, 1, 1, 0]);
    if (kind === 'up') return { opacity, transform: [{ translateY: 22 * away }] };
    return { opacity, transform: [{ translateX: (kind === 'fromLeft' ? -36 : 36) * away }] };
  });

  return <Animated.View style={[style, moving]}>{children}</Animated.View>;
}
