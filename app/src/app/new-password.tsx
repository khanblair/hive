import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { setPassword } from '../data/actions';
import { message, messageFor } from '../data/messages';
import { useSession } from '../data/session';
import { supabase } from '../data/supabase';
import { NewPasswordView } from '../features/auth/new-password-view';

/** Reached from the link in the reset email, or from your account. */
export default function NewPassword() {
  const { code, error_description } = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const session = useSession();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(error_description ? 'This link no longer works. Ask for a new one.' : null);
  const [busy, setBusy] = useState(false);
  const exchanged = useRef(false);
  // With a link, nothing is saved until the link is accepted: someone else may be signed in here.
  const [accepted, setAccepted] = useState(!code && !error_description);

  useEffect(() => {
    if (!code || exchanged.current) return;
    exchanged.current = true;
    void supabase.auth.exchangeCodeForSession(code).then(({ error: failure }) => {
      if (failure) setError('This link no longer works. Ask for a new one.');
      else setAccepted(true);
    });
  }, [code]);

  const save = async () => {
    if (value.length < 8) return setError(message('weak_password'));
    if (!session || !accepted) return setError('This link no longer works. Ask for a new one.');
    setBusy(true);
    setError(null);
    try {
      await setPassword(value);
      // From your account you go back there. From the reset link you start over.
      if (!code && router.canGoBack()) router.back();
      else router.replace('/');
    } catch (failure) {
      setError(messageFor(failure));
      setBusy(false);
    }
  };

  return (
    <NewPasswordView
      password={value}
      error={error}
      busy={busy || (!accepted && !error)}
      onPassword={setValue}
      onSave={save}
      back={session && !code && !error_description ? 'Account' : 'Back'}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );
}
