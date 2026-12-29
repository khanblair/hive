import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

export type JoinForm = { code: string; name: string; email: string; password: string };
export type JoinErrors = Partial<Record<keyof JoinForm, string>>;

type Props = {
  form: JoinForm;
  errors?: JoinErrors;
  busy?: boolean;
  /** The code is being looked up as you type, or has been found good. */
  code?: 'checking' | 'ok';
  onChange: (field: keyof JoinForm, value: string) => void;
  onNext: () => void;
  onBack: () => void;
};

export function JoinView({ form, errors = {}, busy, code, onChange, onNext, onBack }: Props) {
  const t = useTheme();
  const gap = <View style={{ height: t.v(14) }} />;
  return (
    <Screen nav={{ title: 'Join Hive', back: 'Sign in', onBack }}>
      <View style={{ paddingTop: t.v(20), paddingHorizontal: 16, paddingBottom: 16 }}>
        <Txt tone="textMuted" style={{ marginBottom: t.v(18) }}>
          The owner sends you a code. It works once.
        </Txt>
        <TextField
          label="Invite code"
          value={form.code}
          onChangeText={(value) => onChange('code', value)}
          autoCapitalize="characters"
          autoCorrect={false}
          error={errors.code}
          note={code === 'ok' ? 'Code works' : null}
        />
        {gap}
        <TextField label="Your name" value={form.name} onChangeText={(value) => onChange('name', value)} autoComplete="name" error={errors.name} />
        {gap}
        <TextField
          label="Email"
          value={form.email}
          onChangeText={(value) => onChange('email', value)}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        {gap}
        <TextField
          label="Password"
          value={form.password}
          onChangeText={(value) => onChange('password', value)}
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          error={errors.password}
        />
        <View style={{ height: t.v(20) }} />
        <Button label="Next" busy={busy || code === 'checking'} busyLabel="Checking" onPress={onNext} />
      </View>
    </Screen>
  );
}
