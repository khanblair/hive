import { router } from 'expo-router';
import { useState } from 'react';
import { changeEmail } from '../../data/actions';
import { messageFor } from '../../data/messages';
import { EmailView } from '../../features/settings/email-view';

export default function Email() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Type your email address.');
    setBusy(true);
    setError(null);
    try {
      await changeEmail(email);
      setSent(true);
    } catch (failure) {
      setError(messageFor(failure));
    }
    setBusy(false);
  };

  return <EmailView email={email} sent={sent} error={error} busy={busy} onEmail={setEmail} onSave={save} onBack={() => router.back()} />;
}
