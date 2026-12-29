import { View } from 'react-native';
import { Dialog } from '../../components/ui/dialog';
import { Group, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';

export type AccountDialog =
  | { kind: 'delete'; message: string; onConfirm: () => void }
  | { kind: 'blocked'; message: string; onConfirm: () => void };

type Props = {
  name: string;
  email: string;
  dialog?: AccountDialog | null;
  onBack: () => void;
  onName: () => void;
  onEmail: () => void;
  onPassword: () => void;
  onSignOut: () => void;
  onDelete: () => void;
  onCancel: () => void;
};

export function AccountView({ name, email, dialog, ...props }: Props) {
  const t = useTheme();
  // A long name moves both values under their titles so neither is cut.
  const stacked = name.length > 22;
  return (
    <Screen
      tab="Me"
      nav={{ title: 'Account', back: 'Settings', onBack: props.onBack }}
      overlay={
        dialog ? (
          <Dialog
            title={dialog.kind === 'delete' ? 'Delete your account?' : 'You cannot delete it yet'}
            message={dialog.message}
            confirm={dialog.kind === 'delete' ? 'Delete' : 'See people'}
            destructive={dialog.kind === 'delete'}
            onCancel={props.onCancel}
            onConfirm={dialog.onConfirm}
          />
        ) : null
      }
    >
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Group>
          <Row title="Name" sub={stacked ? name : undefined} value={stacked ? undefined : name} chevron onPress={props.onName} />
          <Row title="Email" sub={stacked ? email : undefined} value={stacked ? undefined : email} chevron onPress={props.onEmail} />
          <Row title="Change password" chevron onPress={props.onPassword} />
        </Group>
        <View style={{ height: t.v(16) }} />
        <Group>
          <Row title="Sign out" onPress={props.onSignOut} />
          <Row title="Delete account" titleTone="danger" onPress={props.onDelete} />
        </Group>
      </View>
    </Screen>
  );
}
