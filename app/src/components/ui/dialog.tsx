import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { scrim, useBackToClose } from './sheet';
import { Txt } from './text';

type Props = {
  title: string;
  message: string;
  confirm: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function Dialog({ title, message, confirm, destructive, onCancel, onConfirm }: Props) {
  const t = useTheme();
  useBackToClose(onCancel);
  const button = { flex: 1, minHeight: 48, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Animated.View
      entering={t.reduceMotion ? undefined : FadeIn.duration(120)}
      style={[StyleSheet.absoluteFill, { backgroundColor: scrim, alignItems: 'center', justifyContent: 'center' }]}
    >
      <View
        accessibilityViewIsModal
        style={{ width: 280, borderRadius: 18, overflow: 'hidden', backgroundColor: t.c.surface, boxShadow: '0 14px 40px rgba(0,0,0,0.22)' }}
      >
        <View style={{ paddingTop: 20, paddingHorizontal: 18, paddingBottom: 18 }}>
          <Txt variant="headline" align="center" accessibilityRole="header">{title}</Txt>
          <Txt variant="subheadline" align="center" style={{ marginTop: 4 }}>{message}</Txt>
        </View>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: t.c.line }}>
          <Press onPress={onCancel} style={button}>
            <Txt tone="accent">Cancel</Txt>
          </Press>
          <Press onPress={onConfirm} style={[button, { borderLeftWidth: 1, borderColor: t.c.line }]}>
            <Txt weight="600" tone={destructive ? 'danger' : 'accent'}>{confirm}</Txt>
          </Press>
        </View>
      </View>
    </Animated.View>
  );
}
