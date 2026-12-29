import { router } from 'expo-router';
import { useState } from 'react';
import { sendReset } from '../data/actions';
import { messageFor } from '../data/messages';
import { ForgotView } from '../features/auth/forgot-view';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!email.includes('@')) return setError('Type your email address.');
    setBusy(true);
    setError(null);
    try {
      await sendReset(email);
      setSent(true);
    } catch (failure) {
      setError(messageFor(failure));
    }
    setBusy(false);
  };

  return (
    <ForgotView email={email} sent={sent} error={error} busy={busy} onEmail={setEmail} onSend={send} onBack={() => router.back()} />
  );
}
