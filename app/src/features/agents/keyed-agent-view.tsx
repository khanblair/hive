import { ImagePlus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { ApiKeyForm } from '../settings/api-key-form';

export type KeyedForm = {
  name: string;
  personality: string;
  face?: string | null;
  uri?: string | null;
  provider: string;
  model: string;
  readsPictures: boolean;
  dailyLimit: number;
  key: string;
  /** The last four of a saved key that is staying. */
  saved: string | null;
};

export type KeyedErrors = Partial<Record<'name' | 'personality' | 'key', string>>;

type Props = {
  /** The saved name. Absent while adding. */
  savedName?: string;
  form: KeyedForm;
  errors?: KeyedErrors;
  /** The provider refused the saved key. */
  refused?: boolean;
  busy?: boolean;
  onChange: (field: 'name' | 'personality' | 'key', value: string) => void;
  onPicture: () => void;
  onReplaceKey: () => void;
  onProvider: () => void;
  onModel: () => void;
  onLimit: () => void;
  onSave: () => void;
  onTest: () => void;
  onBack: () => void;
  overlay?: ReactNode;
};

/** A model's name without the maker in front, so it fits the row. */
export const shortModel = (id: string) => id.slice(id.indexOf('/') + 1);

function Footer({ adding, testing, form, busy, onSave, onTest }: { adding: boolean; testing: boolean } & Pick<Props, 'form' | 'busy' | 'onSave' | 'onTest'>) {
  if (testing) return <Button label="Test again" busy={busy} busyLabel="Testing" onPress={onTest} />;
  const unfinished = adding && !(form.name.trim() && form.personality.trim() && form.key.trim());
  return (
    <Button
      label={adding ? 'Test and add' : 'Save'}
      busy={busy}
      busyLabel={adding ? 'Testing' : 'Saving'}
      disabled={unfinished}
      onPress={onSave}
    />
  );
}

export function KeyedAgentView(props: Props) {
  const t = useTheme();
  const { form, errors = {} } = props;
  const adding = props.savedName === undefined;
  const refused = !!props.refused && !!form.saved;
  const keyError = errors.key ?? (refused ? `Key refused. ${props.savedName} is quiet until you replace it. Other agents are fine.` : null);
  const hasPicture = !!(form.uri || form.face);

  return (
    <Screen
      nav={{ title: props.savedName ?? 'Add an agent', back: 'My agents', onBack: props.onBack }}
      overlay={props.overlay}
      footer={<Footer adding={adding} testing={refused} form={form} busy={props.busy} onSave={props.onSave} onTest={props.onTest} />}
    >
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 14 }}>
          <Press label="Choose a picture for the agent" onPress={props.onPicture}>
            {hasPicture ? (
              <Avatar name={form.name || 'Agent'} face={form.face} uri={form.uri} size={64} />
            ) : (
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.c.tile, borderWidth: 1, borderColor: t.c.control, alignItems: 'center', justifyContent: 'center' }}>
                <ImagePlus size={22 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
              </View>
            )}
          </Press>
          <View style={{ flex: 1 }}>
            <TextField label="Name" value={form.name} onChangeText={(value) => props.onChange('name', value)} error={errors.name} maxLength={40} />
          </View>
        </View>
        <View style={{ height: t.v(12) }} />
        <TextField
          label="Personality"
          value={form.personality}
          onChangeText={(value) => props.onChange('personality', value)}
          error={errors.personality}
          multiline
          maxLength={600}
        />
        <View style={{ height: t.v(16) }} />
        <Group>
          <Row title="Provider" value={form.provider} chevron onPress={props.onProvider} />
          <Row title="Model" sub={form.readsPictures ? 'Reads pictures' : 'Cannot read pictures'} value={shortModel(form.model)} chevron onPress={props.onModel} />
          <Row title="Replies a day, at most" value={String(form.dailyLimit)} chevron onPress={props.onLimit} />
        </Group>
        <View style={{ height: t.v(14) }} />
        <ApiKeyForm
          roomy
          value={form.key}
          saved={form.saved}
          error={keyError}
          placeholder="Paste your key"
          onChange={(value) => props.onChange('key', value)}
          onReplace={props.onReplaceKey}
        />
        {keyError ? null : (
          <Txt variant="footnote" tone="textMuted" style={{ paddingTop: 6, paddingHorizontal: 4 }}>
            Kept encrypted on the server. Nobody can read it back, you included.
          </Txt>
        )}
      </View>
    </Screen>
  );
}
