import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Mark } from '../../components/ui/mark';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

type Props = {
  email: string;
  password: string;
  error?: string | null;
  busy?: boolean;
  onEmail: (value: string) => void;
  onPassword: (value: string) => void;
  onSubmit: () => void;
  onForgot: () => void;
  onJoin: () => void;
};

export function SignInView(props: Props) {
  const t = useTheme();
  return (
    <Screen>
      <View style={{ paddingTop: t.v(56), paddingHorizontal: 16, paddingBottom: 16 }}>
        <Mark size={64} />
        <Txt variant="largeTitle" accessibilityRole="header" style={{ marginTop: t.v(18), marginBottom: 2 }}>
          Welcome to Hive
        </Txt>
        <Txt tone="textMuted" style={{ marginBottom: t.v(26) }}>
          Invite only. Sign in, or join with a code.
        </Txt>
        <TextField
          label="Email"
          value={props.email}
          onChangeText={props.onEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <View style={{ height: t.v(14) }} />
        <TextField
          label="Password"
          value={props.password}
          onChangeText={props.onPassword}
          secure
          autoCapitalize="none"
          autoComplete="current-password"
          error={props.error}
          onSubmitEditing={props.onSubmit}
        />
        <View style={{ height: t.v(18) }} />
        <Button label="Sign in" busy={props.busy} onPress={props.onSubmit} />
        <Button label="Forgot password?" variant="plain" onPress={props.onForgot} style={{ alignSelf: 'center' }} />
        <View style={{ height: 1, backgroundColor: t.c.line, marginTop: t.v(14), marginBottom: t.v(18) }} />
        <Button label="Join with a code" variant="tinted" onPress={props.onJoin} />
      </View>
    </Screen>
  );
}
