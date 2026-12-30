import { useEffect, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

export const scrim = 'rgba(0,0,0,0.42)';

export function useBackToClose(onClose: () => void) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);
}

type Props = { title: string; onClose: () => void; action?: string | null; onAction?: () => void; danger?: boolean; cancel?: string; children: ReactNode };

export function Sheet({ title, onClose, action = 'Done', onAction, danger, cancel, children }: Props) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  useBackToClose(onClose);
  return (
    <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
      <Animated.View entering={t.reduceMotion ? undefined : FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
        <Pressable accessibilityLabel="Close" style={{ flex: 1, backgroundColor: scrim }} onPress={onClose} />
      </Animated.View>
      <Animated.View
        entering={t.reduceMotion ? undefined : SlideInDown.duration(280)}
        accessibilityViewIsModal
        style={{
          backgroundColor: t.c.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
          paddingTop: 8, paddingHorizontal: 16, paddingBottom: 16 + bottom - 2,
          boxShadow: '0 -6px 24px rgba(0,0,0,0.10)',
        }}
      >
        <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.c.control, opacity: 0.6, alignSelf: 'center', marginBottom: 4 }} />
        <View style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {cancel ? (
            <Press onPress={onClose} style={{ minHeight: 48, justifyContent: 'center' }}>
              <Txt variant="subheadline" weight="600" tone="accent">{cancel}</Txt>
            </Press>
          ) : <View />}
          <View pointerEvents="none" style={{ position: 'absolute', left: 80, right: 80 }}>
            <Txt variant="headline" align="center">{title}</Txt>
          </View>
          {action ? (
            <Press onPress={onAction ?? onClose} style={{ minHeight: 48, justifyContent: 'center' }}>
              <Txt variant="subheadline" weight="600" tone={danger ? 'danger' : 'accent'}>{action}</Txt>
            </Press>
          ) : <View />}
        </View>
        {children}
      </Animated.View>
    </View>
  );
}
