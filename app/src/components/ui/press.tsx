import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  label?: string;
  haptic?: boolean;
};

// Press dims, as on iOS. No ripple.
export function Press({ children, style, label, haptic, onPress, disabled, ...rest }: Props) {
  const { haptics } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={(event) => {
        if (haptic && haptics) void Haptics.selectionAsync();
        onPress?.(event);
      }}
      style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
