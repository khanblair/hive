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
  onSave: () => void;
  onBack: () => void;
};

/** Not drawn on the board. Built from the same parts as the reset screen. */
export function EmailView({ email, sent, error, busy, onEmail, onSave, onBack }: Props) {
  const t = useTheme();
  return (
    <Screen nav={{ title: 'Email', back: 'Account', onBack }}>
      <View style={{ paddingTop: t.v(20), paddingHorizontal: 16 }}>
        <Txt tone="textMuted" style={{ marginBottom: t.v(18) }}>
          {sent
            ? 'Check both inboxes. The email changes when you confirm from each.'
            : 'We send a link to your old and new email to confirm the change.'}
        </Txt>
        {sent ? null : (
          <>
            <TextField
              label="New email"
              value={email}
              onChangeText={onEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={error}
            />
            <View style={{ height: t.v(20) }} />
            <Button label="Send links" busy={busy} onPress={onSave} />
          </>
        )}
      </View>
    </Screen>
  );
}
