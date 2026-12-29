import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

export type ProfileForm = { name: string; bio: string; mood: string };

type Props = {
  form: ProfileForm;
  face?: string | null;
  uri?: string | null;
  error?: string | null;
  busy?: boolean;
  overlay?: React.ReactNode;
  onChange: (field: keyof ProfileForm, value: string) => void;
  onPicture: () => void;
  onSave: () => void;
  onBack: () => void;
};

/** Not drawn on the board. Built from the same parts as the agent editor. */
export function EditProfileView({ form, face, uri, error, busy, overlay, onChange, onPicture, onSave, onBack }: Props) {
  const t = useTheme();
  const gap = <View style={{ height: t.v(12) }} />;
  return (
    <Screen
      nav={{ title: 'Edit profile', back: 'Back', onBack }}
      overlay={overlay}
      footer={<Button label="Save" busy={busy} onPress={onSave} />}
    >
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Avatar name={form.name || 'You'} face={face} uri={uri} size={88} />
          <Button label="Change picture" variant="plain" onPress={onPicture} />
        </View>
        {gap}
        <TextField label="Name" value={form.name} onChangeText={(value) => onChange('name', value)} error={error} maxLength={40} />
        {gap}
        <TextField label="Bio" value={form.bio} onChangeText={(value) => onChange('bio', value)} multiline maxLength={160} />
        {gap}
        <TextField label="Mood" value={form.mood} onChangeText={(value) => onChange('mood', value)} maxLength={60} />
      </View>
    </Screen>
  );
}
