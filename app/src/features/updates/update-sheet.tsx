// The sheet that says an update is ready. It sits over the app; Later closes it and the update waits.
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/button';
import { Hairline } from '../../components/ui/group';
import { scrim, useBackToClose } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { IconTile, iconFor } from '../settings/app-icon-view';

type Props = {
  heading: string;
  /** For example "Hive 1.0.1". */
  subtitle: string;
  iconId: string;
  /** What the update changes, one line each. */
  notes: string[];
  action: string;
  footnote: string;
  onAction: () => void;
  onLater: () => void;
};

function Notes({ notes }: { notes: string[] }) {
  const t = useTheme();
  return (
    <View>
      {notes.map((note, i) => (
        <View key={note}>
          {i > 0 ? <Hairline inset={0} /> : null}
          <View style={{ paddingVertical: t.v(14) }}>
            <Txt>{note}</Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

export function UpdateSheet(props: Props) {
  const { heading, subtitle, iconId, notes, action, footnote, onAction, onLater } = props;
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  useBackToClose(onLater);
  return (
    <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
      <Animated.View entering={t.reduceMotion ? undefined : FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
        <Pressable accessibilityLabel="Later" style={{ flex: 1, backgroundColor: scrim }} onPress={onLater} />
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
        <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.c.control, opacity: 0.6, alignSelf: 'center', marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconTile icon={iconFor(iconId)} size={56} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt variant="title">{heading}</Txt>
            <Txt tone="textMuted">{subtitle}</Txt>
          </View>
        </View>
        <View style={{ marginTop: t.v(16) }}>
          <Notes notes={notes} />
        </View>
        <View style={{ marginTop: t.v(12), gap: 4 }}>
          <Button label={action} onPress={onAction} />
          <Button label="Later" variant="plain" onPress={onLater} />
        </View>
        <Txt variant="footnote" tone="textMuted" align="center" style={{ marginTop: t.v(6) }}>{footnote}</Txt>
      </Animated.View>
    </View>
  );
}
