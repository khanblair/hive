import { Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

export type ToastProps = { message: string; tick?: boolean; action?: { label: string; onPress: () => void } };

export function ToastPill({ message, tick, action }: ToastProps) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        minHeight: 48, borderRadius: 24, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line,
      }}
    >
      {tick ? <Check size={18 * t.iconScale} strokeWidth={2.2} color={t.c.success} /> : null}
      <Txt variant="subheadline" weight="500" style={{ flexShrink: 1 }}>{message}</Txt>
      {action ? (
        <Press onPress={action.onPress} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 }}>
          <Txt variant="subheadline" weight="600" tone="accent">{action.label}</Txt>
        </Press>
      ) : null}
    </View>
  );
}

/** `lift` raises it clear of a bar of buttons. */
export function Toast({ onDone, lift = 0, ...pill }: ToastProps & { onDone: () => void; lift?: number }) {
  const { bottom } = useSafeAreaInsets();
  // Longer when there is something to press.
  const stay = pill.action ? 5000 : 2500;
  useEffect(() => {
    const timer = setTimeout(onDone, stay);
    return () => clearTimeout(timer);
  }, [pill.message, stay, onDone]);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: bottom + 80 + lift, alignItems: 'center' }}>
      <ToastPill {...pill} />
    </View>
  );
}
