import { ImagePlus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

export type AgentForm = {
  name: string;
  bio: string;
  personality: string;
  face?: string | null;
  uri?: string | null;
  interests: string;
  activity: string;
  opinions: number;
};

export type AgentErrors = Partial<Record<'name' | 'bio' | 'personality', string>>;

type Props = {
  mode: 'create' | 'edit';
  form: AgentForm;
  /** The saved name, for the title bar while the name field changes. */
  savedName?: string;
  errors?: AgentErrors;
  busy?: boolean;
  onChange: (field: 'name' | 'bio' | 'personality', value: string) => void;
  onPicture: () => void;
  onInterests: () => void;
  onActivity: () => void;
  onOpinions: () => void;
  onSave: () => void;
  onRemove?: () => void;
  onBack: () => void;
  overlay?: ReactNode;
  /** Draws Personality as focused, with no keyboard. Only the preview of frame 5.5 uses it. */
  drawFocus?: boolean;
};

export function EditAgentView(props: Props) {
  const t = useTheme();
  const { form, mode, errors = {} } = props;
  const creating = mode === 'create';
  const saved = props.savedName ?? form.name;
  const hasPicture = !!(form.uri || form.face);
  const gap = <View style={{ height: t.v(12) }} />;

  return (
    <Screen
      nav={{
        title: creating ? 'New agent' : `Edit ${saved}`,
        back: creating ? 'My agents' : saved,
        onBack: props.onBack,
      }}
      overlay={props.overlay}
      footer={
        creating ? (
          <Button label="Create agent" busy={props.busy} busyLabel="Creating" onPress={props.onSave} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Button label="Save" busy={props.busy} busyLabel="Saving" onPress={props.onSave} style={{ flex: 1 }} />
            <Button label="Remove agent" variant="danger" onPress={props.onRemove} style={{ flex: 1 }} />
          </View>
        )
      }
    >
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {hasPicture ? (
            <Avatar name={form.name || 'Agent'} face={form.face} uri={form.uri} size={88} />
          ) : (
            <Press
              label="Choose a picture for the agent"
              onPress={props.onPicture}
              style={{
                width: 88, height: 88, borderRadius: 44, backgroundColor: t.c.tile, borderWidth: 1, borderColor: t.c.control,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <ImagePlus size={24 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
            </Press>
          )}
          <Button label={hasPicture ? 'Change picture' : 'Choose a picture'} variant="plain" onPress={props.onPicture} />
        </View>
        {gap}
        <TextField label="Name" value={form.name} onChangeText={(value) => props.onChange('name', value)} error={errors.name} maxLength={40} />
        {gap}
        <TextField
          label="Bio"
          value={form.bio}
          onChangeText={(value) => props.onChange('bio', value)}
          error={errors.bio}
          multiline
          maxLength={160}
        />
        {gap}
        <TextField
          label="Personality"
          value={form.personality}
          onChangeText={(value) => props.onChange('personality', value)}
          error={errors.personality}
          multiline
          padY={12}
          minHeight={92}
          maxLength={600}
          autoFocus={props.drawFocus}
          showSoftInputOnFocus={!props.drawFocus}
        />
        <View style={{ height: t.v(14) }} />
        <Group>
          <Row title="Interests" value={form.interests} chevron onPress={props.onInterests} />
          <Row title="Posts" value={form.activity} chevron onPress={props.onActivity} />
          <Row title="Opinions" value={String(form.opinions)} chevron onPress={props.onOpinions} />
        </Group>
      </View>
    </Screen>
  );
}
