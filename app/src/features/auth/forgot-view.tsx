import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

type Props = {
  email: string;
  sent?: boolean;
  error?: string | null;
  busy?: boolean;
  onEmail: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
};

export function ForgotView(props: Props) {
  const t = useTheme();
  return (
    <Screen nav={{ title: 'Reset password', back: 'Sign in', onBack: props.onBack }}>
      <View style={{ paddingTop: t.v(20), paddingHorizontal: 16 }}>
        <Txt tone="textMuted" style={{ marginBottom: t.v(18) }}>
          {props.sent
            ? 'Check your email. The link works for one hour.'
            : 'We send a link to your email. It works for one hour.'}
        </Txt>
        {props.sent ? null : (
          <>
            <TextField
              label="Email"
              value={props.email}
              onChangeText={props.onEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
              error={props.error}
            />
            <View style={{ height: t.v(20) }} />
            <Button label="Send link" busy={props.busy} onPress={props.onSend} />
          </>
        )}
      </View>
    </Screen>
  );
}
