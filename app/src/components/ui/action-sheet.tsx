import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/theme';
import { Hairline } from './group';
import { Press } from './press';
import { scrim, useBackToClose } from './sheet';
import { Txt } from './text';

export type SheetAction = { label: string; icon?: LucideIcon; destructive?: boolean; selected?: boolean; onPress: () => void };

type Props = { title?: string; actions: SheetAction[]; onClose: () => void };

export function ActionSheet({ title, actions, onClose }: Props) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  useBackToClose(onClose);
  const card = { backgroundColor: t.c.surface, borderRadius: 18, overflow: 'hidden' as const };
  return (
    <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
      <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} onPress={onClose} />
      <Animated.View
        entering={t.reduceMotion ? undefined : SlideInDown.duration(280)}
        accessibilityViewIsModal
        style={{ marginHorizontal: 10, marginBottom: bottom + 2, gap: 8 }}
      >
        <View style={card}>
          {title ? (
            <Txt variant="footnote" weight="600" tone="textMuted" align="center" style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
              {title}
            </Txt>
          ) : null}
          {actions.map((action, i) => (
            <View key={action.label}>
              {title || i > 0 ? <Hairline inset={0} /> : null}
              <Press onPress={action.onPress} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                {action.icon ? <action.icon size={20 * t.iconScale} strokeWidth={1.75} color={action.destructive ? t.c.danger : t.c.accent} /> : null}
                <Txt tone={action.destructive ? 'danger' : 'accent'} weight={action.selected ? '600' : '400'}>
                  {action.label}
                </Txt>
              </Press>
            </View>
          ))}
        </View>
        <Press onPress={onClose} style={[card, { minHeight: 54, alignItems: 'center', justifyContent: 'center' }]}>
          <Txt weight="600" tone="accent">Cancel</Txt>
        </Press>
      </Animated.View>
    </View>
  );
}
