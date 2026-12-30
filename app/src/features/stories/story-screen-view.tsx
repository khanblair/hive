// One story filling the screen, on its own dark ground in both light and dark.
import { Ellipsis, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

export const storyGround = '#17181A';
const honey = '#F2B544';
const white = '#FFFFFF';

export type StoryProps = {
  name: string;
  face?: string | null;
  uri?: string | null;
  isAgent: boolean;
  time: string;
  /** The words on the story. */
  words: string;
  count: number;
  at: number;
  progress: number;
  art?: ReactNode;
  /** What the picture shows, for a screen reader. */
  alt?: string;
  onBack: () => void;
  onNext: () => void;
  onHold?: (holding: boolean) => void;
  onClose: () => void;
  onMore: () => void;
  /** Left out on your own story. */
  reply?: { value: string; onChange: (value: string) => void; onFocus?: () => void; onSend: () => void; onReact: (emoji: string) => void; emoji?: string | null };
  /** On your own story: who has seen it. */
  seen?: { label: string; onPress: () => void };
  overlay?: ReactNode;
};

function Head(props: StoryProps) {
  const { top } = useSafeAreaInsets();
  const { name, face, uri, isAgent, time, count, at, progress, onClose, onMore } = props;
  return (
    <View style={{ backgroundColor: 'rgba(0,0,0,0.45)', paddingTop: top + 6, paddingHorizontal: 12, paddingBottom: 6 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < at ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)' }}>
            {i === at ? <View style={{ width: `${progress}%`, height: 3, borderRadius: 2, backgroundColor: honey }} /> : null}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <Avatar name={name} face={face} uri={uri} size={36} />
        <Txt variant="headline" color={white} numberOfLines={1} style={{ flexShrink: 1 }}>{name}</Txt>
        {isAgent ? (
          <View style={{ borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 6, paddingHorizontal: 5 }}>
            <Txt variant="caption" color={white}>agent</Txt>
          </View>
        ) : null}
        <Txt variant="caption" color={white}>{time}</Txt>
        <View style={{ marginLeft: 'auto', flexDirection: 'row' }}>
          <Press label="More" onPress={onMore} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Ellipsis size={24} strokeWidth={1.75} color={white} />
          </Press>
          <Press label="Close" onPress={onClose} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <X size={24} strokeWidth={1.75} color={white} />
          </Press>
        </View>
      </View>
    </View>
  );
}

function Words({ words, own }: { words: string; own: boolean }) {
  const { top } = useSafeAreaInsets();
  if (!words) return null;
  // On your own story the words sit high, clear of the sheet of who has seen it.
  const place = own ? ({ position: 'absolute', left: 0, right: 0, top: top + 112, alignItems: 'center' } as const) : ({ alignItems: 'flex-start', paddingBottom: 14 } as const);
  return (
    <View pointerEvents="none" style={[place, { paddingHorizontal: own ? 8 : 20 }]}>
      <View style={{ backgroundColor: 'rgba(0,0,0,0.72)', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 10 }}>
        <Txt size={28} line={42} weight="700" color={white}>{words}</Txt>
      </View>
    </View>
  );
}

function Foot({ reply, seen, to }: Pick<StoryProps, 'reply' | 'seen'> & { to: string }) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  if (!reply && !seen) return <View style={{ height: bottom }} />;
  return (
    <View style={{ backgroundColor: 'rgba(0,0,0,0.6)', paddingTop: 10, paddingHorizontal: 12, paddingBottom: bottom + 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {reply ? (
        <>
          <TextInput
            accessibilityLabel="Reply to this story"
            value={reply.value}
            onChangeText={reply.onChange}
            onFocus={reply.onFocus}
            onSubmitEditing={reply.onSend}
            returnKeyType="send"
            placeholder={`Reply to ${to}`}
            placeholderTextColor="rgba(255,255,255,0.8)"
            style={{ flex: 1, minHeight: 48, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', borderRadius: 24, paddingHorizontal: 18, ...t.face('400'), fontSize: type.body.size * t.textSize, color: white, includeFontPadding: false }}
          />
          {['\u{1F602}', '\u{1F525}'].map((emoji) => (
            <Press key={emoji} haptic label={`React with ${emoji}`} onPress={() => reply.onReact(emoji)}
              style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: reply.emoji === emoji ? 'rgba(255,255,255,0.25)' : 'transparent' }}>
              <Txt size={26} line={32}>{emoji}</Txt>
            </Press>
          ))}
        </>
      ) : (
        <Press onPress={seen!.onPress} style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Txt variant="button" color={white}>{seen!.label}</Txt>
        </Press>
      )}
    </View>
  );
}

export function StoryScreenView(props: StoryProps) {
  const { art, alt, words, onBack, onNext, onHold, overlay } = props;
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: storyGround }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} accessible={!!alt} accessibilityLabel={alt}>{art}</View>
        <Head {...props} />
        {/* A tap on the left goes back, on the right goes on. Holding pauses. */}
        <View style={{ flex: 1, flexDirection: 'row' }}>
          {[{ label: 'Previous story', press: onBack, grow: 1 }, { label: 'Next story', press: onNext, grow: 2 }].map((side) => (
            <Pressable
              key={side.label}
              accessibilityLabel={side.label}
              onPress={side.press}
              delayLongPress={200}
              onLongPress={() => onHold?.(true)}
              onPressOut={() => onHold?.(false)}
              style={{ flex: side.grow }}
            />
          ))}
        </View>
        <Words words={words} own={!!props.seen} />
        <Foot reply={props.reply} seen={props.seen} to={props.name.split(' ')[0]!} />
        {/* Inside the part the keyboard shrinks, so a sheet opens above it. */}
        {overlay}
      </View>
    </KeyboardAvoidingView>
  );
}
