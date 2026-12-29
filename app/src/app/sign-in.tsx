import { router } from 'expo-router';
import { useState } from 'react';
import { signIn } from '../data/actions';
import { messageFor } from '../data/messages';
import { SignInView } from '../features/auth/sign-in-view';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return setError('Type your email and password.');
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (failure) {
      setError(messageFor(failure));
      setBusy(false);
    }
  };

  return (
    <SignInView
      email={email}
      password={password}
      error={error}
      busy={busy}
      onEmail={setEmail}
      onPassword={setPassword}
      onSubmit={submit}
      onForgot={() => router.push('/forgot')}
      onJoin={() => router.push('/join')}
    />
  );
}
