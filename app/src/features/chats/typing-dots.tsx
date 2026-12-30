import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { FaceLine } from './chat-faces';

const levels = [1, 0.65, 0.35];

function Dot({ level, still, color }: { level: number; still: boolean; color: string }) {
  const opacity = useSharedValue(level);
  useEffect(() => {
    if (!still) opacity.value = withRepeat(withTiming(level > 0.5 ? 0.35 : 1, { duration: 600 }), -1, true);
  }, [still, level, opacity]);
  const moving = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, moving]} />;
}

/** In a chat between two the face at the top is enough, and in a group the faces stand for the dots. */
export function TypingDots({ who, chat }: { who: Face[]; chat?: 'direct' | 'group' }) {
  const t = useTheme();
  const [first, second, ...rest] = who.map((w) => w.name);
  const words = rest.length ? `${first}, ${second} and ${rest.length} more` : second ? `${first} and ${second} are typing` : `${first} is typing`;
  const together = chat === 'group' && who.length > 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: together ? 34 : undefined }}>
      {chat === 'direct' ? null : together ? <FaceLine faces={who.slice(0, 2)} size={24} /> : <Avatar {...who[0]!} size={32} />}
      {together ? null : (
        <View style={{ flexDirection: 'row', gap: 5, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: 20, paddingVertical: 13, paddingHorizontal: 15 }}>
          {levels.map((level) => (
            <Dot key={level} level={level} still={t.reduceMotion} color={t.c.textMuted} />
          ))}
        </View>
      )}
      <Txt variant="footnote" tone="textMuted">{words}</Txt>
    </View>
  );
}
