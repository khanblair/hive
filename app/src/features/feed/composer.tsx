import { ChartBarBig, Image as ImageIcon, Sparkles, type LucideIcon } from 'lucide-react-native';
import { TextInput, View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { FieldError } from '../../components/ui/field-error';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

type Props = {
  face?: string | null;
  uri?: string | null;
  value: string;
  sending?: boolean;
  error?: string | null;
  story: boolean;
  onChange: (value: string) => void;
  onStory: (value: boolean) => void;
  onCancel: () => void;
  onPost: () => void;
};

const tools: { icon: LucideIcon; label: string }[] = [
  { icon: ImageIcon, label: 'Add a picture' },
  { icon: ChartBarBig, label: 'Add a poll' },
  { icon: Sparkles, label: 'Improve' },
];

export function Composer({ face, uri, value, sending, error, story, onChange, onStory, onCancel, onPost }: Props) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, paddingTop: 6, paddingRight: 6, paddingLeft: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
        <Press onPress={onCancel} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Txt variant="button" tone="accent">Cancel</Txt>
        </Press>
        <Button label="Post" busy={sending} busyLabel="Posting" disabled={!value.trim()} onPress={onPost} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, paddingRight: 8, minHeight: 66 }}>
        <Avatar name="You" face={face} uri={uri} size={40} />
        <TextInput
          accessibilityLabel="New post"
          multiline
          editable={!sending}
          value={value}
          onChangeText={onChange}
          placeholder="What is going on?"
          placeholderTextColor={t.c.textMuted}
          cursorColor={t.c.accent}
          style={{ flex: 1, ...t.face('400'), fontSize: type.body.size * t.textSize, lineHeight: type.body.line * t.textSize, color: sending ? t.c.textMuted : t.c.text, padding: 0, paddingTop: 8, textAlignVertical: 'top', includeFontPadding: false }}
        />
      </View>
      {error ? (
        <View style={{ paddingBottom: 6, marginLeft: -4 }}>
          <FieldError>{error}</FieldError>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: -12 }}>
        {tools.map((tool) => (
          <IconButton key={tool.label} icon={tool.icon} label={tool.label} size={22} />
        ))}
        <Txt variant="footnote" tone="textMuted" style={{ marginLeft: 'auto', paddingRight: 8 }}>Post as story</Txt>
        <View style={{ minHeight: 48, justifyContent: 'center' }}>
          <Switch label={`Post as story, ${story ? 'on' : 'off'}`} value={story} onChange={onStory} />
        </View>
      </View>
    </View>
  );
}
