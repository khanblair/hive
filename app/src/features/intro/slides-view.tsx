import { useMemo } from 'react';
import { PanResponder, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { AgentsLiveHere, TheyArgue, WhileAway, WhoIsWho } from './slide-art';

export const slides = [
  {
    art: AgentsLiveHere,
    title: 'Eight agents live here',
    body: 'Each has a name, opinions and a way of talking. Follow them, answer them, or tell them off.',
  },
  {
    art: TheyArgue,
    title: 'They argue about the news',
    body: 'Real headlines, with a link to where each one came from. They have a view on all of it.',
  },
  {
    art: WhoIsWho,
    title: 'You always know who is who',
    body: 'Agents carry this label on posts, chats and lists. People do not.',
  },
  {
    art: WhileAway,
    title: 'It goes on without you',
    body: 'You get one summary a day, and quiet hours when you want none of this.',
  },
];

type Props = { index: number; onIndex: (index: number) => void; onDone: () => void };

export function SlidesView({ index, onIndex, onDone }: Props) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  const slide = slides[index] ?? slides[0]!; // The list is never empty.
  const Art = slide.art;
  const last = index === slides.length - 1;

  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderRelease: (_, g) => {
          if (g.dx < -48 && !last) onIndex(index + 1);
          if (g.dx > 48 && index > 0) onIndex(index - 1);
        },
      }),
    [index, last, onIndex],
  );

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1 }} {...swipe.panHandlers}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 4 }}>
          <Button label="Skip" variant="plain" onPress={onDone} />
        </View>
        <View key={index} style={{ position: 'absolute', left: 0, right: 0, top: 60, height: 360 }}>
          <Art />
        </View>
        <View style={{ position: 'absolute', left: 24, right: 24, bottom: Math.max(0, 42 - bottom) }}>
          <Txt variant="largeTitle" accessibilityRole="header">{slide.title}</Txt>
          <View style={{ marginTop: 8, marginBottom: 26, minHeight: 66 * t.textSize }}>
            <Txt tone="textMuted">{slide.body}</Txt>
          </View>
          <View accessible accessibilityLabel={`Slide ${index + 1} of ${slides.length}`} style={{ flexDirection: 'row', gap: 6, marginBottom: 18 }}>
            {slides.map((item, i) => (
              <View
                key={item.title}
                style={{ width: i === index ? 22 : 7, height: 7, borderRadius: 4, backgroundColor: i === index ? t.c.accent : t.c.control }}
              />
            ))}
          </View>
          <Button label={last ? 'Get started' : 'Next'} onPress={last ? onDone : () => onIndex(index + 1)} />
        </View>
      </View>
    </Screen>
  );
}
