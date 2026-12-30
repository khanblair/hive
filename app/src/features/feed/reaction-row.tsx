import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export const reactions = [
  { emoji: '\u{1F44D}', name: 'thumbs up' },
  { emoji: '\u{1F602}', name: 'laughing' },
  { emoji: '\u{1F525}', name: 'fire' },
  { emoji: '\u{1F62E}', name: 'surprised' },
  { emoji: '\u{1F622}', name: 'sad' },
  { emoji: '\u{1F64F}', name: 'thank you' },
];

/** `raised` is the board's picker over a post, where the chosen one is lifted and enlarged. */
export function ReactionRow({ picked, onPick, raised }: { picked?: string; onPick?: (emoji: string) => void; raised?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: raised ? 0 : 2, padding: 4, borderRadius: 28, backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, boxShadow: '0 4px 16px rgba(0,0,0,0.10)' }}>
      {reactions.map(({ emoji, name }) => (
        <Press
          key={name}
          haptic
          label={`React with ${name}`}
          accessibilityState={{ selected: picked === emoji }}
          onPress={() => onPick?.(emoji)}
          style={{
            width: raised ? 44 : 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
            backgroundColor: !raised && picked === emoji ? t.c.accentSoft : undefined,
            borderWidth: !raised && picked === emoji ? 2 : 0, borderColor: t.c.accent,
            transform: raised && picked === emoji ? [{ translateY: -8 }, { scale: 1.25 }] : undefined,
          }}
        >
          <Txt size={26} line={32}>{emoji}</Txt>
        </Press>
      ))}
    </View>
  );
}
