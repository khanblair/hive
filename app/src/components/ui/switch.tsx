import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme/theme';
import { Press } from './press';

type Props = { value: boolean; onChange: (value: boolean) => void; label: string };

export function Switch({ value, onChange, label }: Props) {
  const t = useTheme();
  const x = useSharedValue(value ? 20 : 0);
  useEffect(() => {
    x.value = t.reduceMotion ? (value ? 20 : 0) : withTiming(value ? 20 : 0, { duration: 120 });
  }, [value, t.reduceMotion, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Press
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      label={label}
      haptic
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={{ width: 52, height: 32, padding: 3, borderRadius: 16, backgroundColor: value ? t.c.accent : t.c.control }}
    >
      <Animated.View style={[{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF' }, knob]} />
    </Press>
  );
}
