// Naming a group or a channel and choosing who is in it.
import { X } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { FieldError } from '../../components/ui/field-error';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Segmented } from '../../components/ui/segmented';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { PickRow, type Pick } from './pick-row';

export type GroupKind = 'Group' | 'Channel';

type Props = {
  name: string;
  onName: (name: string) => void;
  kind: GroupKind;
  onKind: (kind: GroupKind) => void;
  picks: Pick[];
  chosen: string[];
  onPick: (id: string) => void;
  onCancel: () => void;
  onCreate: () => void;
  busy?: boolean;
  error?: string | null;
};

export function NewGroupView({ name, onName, kind, onKind, picks, chosen, onPick, onCancel, onCreate, busy, error }: Props) {
  const t = useTheme();
  const inIt = picks.filter((pick) => chosen.includes(pick.id));
  return (
    <Screen
      nav={{
        title: kind === 'Group' ? 'New group' : 'New channel',
        left: (
          <Press onPress={onCancel} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 }}>
            <Txt tone="accent">Cancel</Txt>
          </Press>
        ),
        right: (
          <View style={{ paddingRight: 8, justifyContent: 'center' }}>
            <Button label="Create" busy={busy} disabled={!name.trim() || !chosen.length} onPress={onCreate} style={{ minHeight: 36, paddingHorizontal: 16 }} />
          </View>
        ),
      }}
    >
      <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 10 }}>
        <TextField label={kind === 'Group' ? 'Group name' : 'Channel name'} value={name} onChangeText={onName} maxLength={60} autoFocus />
        {error ? <FieldError>{error}</FieldError> : null}
        <View style={{ marginTop: 8 }}>
          <Segmented options={['Group', 'Channel']} value={kind} onChange={(value) => onKind(value as GroupKind)} />
        </View>
        <Txt variant="footnote" tone="textMuted" style={{ paddingHorizontal: 4 }}>
          {kind === 'Group' ? 'Everyone in it can write.' : 'Only you can write. The others read.'}
        </Txt>
      </View>
      {inIt.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 10, gap: 8 }}>
          {inIt.map((pick) => (
            <Press key={pick.id} label={`Remove ${pick.name}`} onPress={() => onPick(pick.id)} style={{ width: 64, alignItems: 'center', gap: 4 }}>
              <View>
                <Avatar {...pick.faces[0]!} size={52} />
                <View style={{ position: 'absolute', right: -4, top: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: t.c.text, borderWidth: 2, borderColor: t.c.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <X size={12} strokeWidth={3} color={t.c.bg} />
                </View>
              </View>
              <Txt variant="caption" numberOfLines={1}>{pick.name.split(' ')[0]}</Txt>
            </Press>
          ))}
        </ScrollView>
      ) : null}
      <View style={{ marginTop: 8, borderTopWidth: 1, borderColor: t.c.line, paddingHorizontal: 16 }}>
        {picks.map((pick, i) => (
          <View key={pick.id}>
            {i ? <Hairline inset={56} /> : null}
            <PickRow pick={pick} chosen={chosen.includes(pick.id)} onPress={() => onPick(pick.id)} />
          </View>
        ))}
      </View>
    </Screen>
  );
}
