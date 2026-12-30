// Making a story: a picture or a plain ground, words on it, and a caption for the picture.
import { Captions, Image as ImageIcon, Type, X } from 'lucide-react-native';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../../components/ui/button';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';
import { storyGround } from './story-screen-view';

const white = '#FFFFFF';

type Props = {
  words: string;
  onWords: (words: string) => void;
  /** Null while the caption box is not open. */
  caption: string | null;
  onCaption: (caption: string) => void;
  onAddCaption: () => void;
  art?: ReactNode;
  onPicture: () => void;
  onClose: () => void;
  onPost: () => void;
  busy?: boolean;
  error?: string | null;
  overlay?: ReactNode;
  autoFocus?: boolean;
};

const round = { width: 48, height: 48, alignItems: 'center' as const, justifyContent: 'center' as const };

export function StoryComposeView(props: Props) {
  const { words, onWords, caption, onCaption, onAddCaption, art, onPicture, onClose, onPost, busy, error, overlay, autoFocus } = props;
  const t = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const box = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: storyGround }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>{art}</View>
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.45)', paddingTop: top + 6, paddingHorizontal: 6, paddingBottom: 6 }}>
          <Press label="Close" onPress={onClose} style={round}>
            <X size={24} strokeWidth={1.75} color={white} />
          </Press>
          <View style={{ marginLeft: 'auto', flexDirection: 'row' }}>
            <Press label="Write on it" onPress={() => box.current?.focus()} style={round}>
              <Type size={24} strokeWidth={1.75} color={white} />
            </Press>
            <Press label="Add a picture" onPress={onPicture} style={round}>
              <ImageIcon size={24} strokeWidth={1.75} color={white} />
            </Press>
          </View>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 64 }}>
          <View style={{ backgroundColor: 'rgba(0,0,0,0.72)', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 10, maxWidth: '100%' }}>
            <TextInput
              ref={box}
              accessibilityLabel="Words on the story"
              value={words}
              onChangeText={onWords}
              autoFocus={autoFocus}
              multiline
              maxLength={200}
              placeholder="Say something"
              placeholderTextColor="rgba(255,255,255,0.7)"
              cursorColor="#F2B544"
              style={{ ...t.face('700'), fontSize: 28 * t.textSize, lineHeight: 42 * t.textSize, color: white, textAlign: 'center', padding: 0, minWidth: 180, includeFontPadding: false }}
            />
          </View>
        </View>
        <View style={{ backgroundColor: 'rgba(0,0,0,0.6)', paddingTop: 10, paddingHorizontal: 16, paddingBottom: bottom + 10 }}>
          {error ? <Txt variant="footnote" color="#FFB4A8" style={{ paddingBottom: 6 }}>{error}</Txt> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              {caption === null || !art ? (
                <Press onPress={onAddCaption} disabled={!art} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, opacity: art ? 1 : 0.6 }}>
                  <Captions size={20} strokeWidth={1.75} color={white} />
                  <Txt variant="button" color={white}>Add a caption</Txt>
                </Press>
              ) : (
                <TextInput
                  accessibilityLabel="Caption"
                  autoFocus
                  value={caption}
                  onChangeText={onCaption}
                  maxLength={200}
                  placeholder="What the picture shows"
                  placeholderTextColor="rgba(255,255,255,0.7)"
                  style={{ minHeight: 40, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.6)', ...t.face('400'), fontSize: type.subheadline.size * t.textSize, color: white, padding: 0, includeFontPadding: false }}
                />
              )}
              <Txt variant="caption" color={white}>Everyone sees it for 24 hours.</Txt>
            </View>
            <Button label="Post story" busy={busy} disabled={!words.trim() && !art} onPress={onPost} />
          </View>
        </View>
        {/* Inside the part the keyboard shrinks, so a sheet opens above it. */}
        {overlay}
      </View>
    </KeyboardAvoidingView>
  );
}
