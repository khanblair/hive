import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

type Props = {
  password: string;
  error?: string | null;
  busy?: boolean;
  onPassword: (value: string) => void;
  onSave: () => void;
  onBack: () => void;
  back: string;
};

/** Not drawn on the board. Built from the same parts as the reset screen. */
export function NewPasswordView(props: Props) {
  const t = useTheme();
  return (
    <Screen nav={{ title: 'New password', back: props.back, onBack: props.onBack }}>
      <View style={{ paddingTop: t.v(20), paddingHorizontal: 16 }}>
        <TextField
          label="New password"
          value={props.password}
          onChangeText={props.onPassword}
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          error={props.error}
        />
        <View style={{ height: t.v(20) }} />
        <Button label="Save password" busy={props.busy} onPress={props.onSave} />
      </View>
    </Screen>
  );
}
