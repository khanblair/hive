import { router } from 'expo-router';
import { useState } from 'react';
import { checkCode, join, ServerRefusal } from '../data/actions';
import { message, messageFor } from '../data/messages';
import { useCodeCheck } from '../features/join/use-code-check';
import { ConsentView } from '../features/join/consent-view';
import { JoinView, type JoinErrors, type JoinForm } from '../features/join/join-view';

const fieldFor: Record<string, keyof JoinForm> = { name_taken: 'name', email_taken: 'email', weak_password: 'password' };

function problems(form: JoinForm): JoinErrors {
  const errors: JoinErrors = {};
  if (!form.code.trim()) errors.code = 'Type the code you were sent.';
  if (!form.name.trim()) errors.name = 'Type your name.';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Type your email address.';
  if (form.password.length < 8) errors.password = message('weak_password');
  return errors;
}

/** Code and details first, then what goes to the AI. Nothing is made until you agree. */
export default function Join() {
  const [form, setForm] = useState<JoinForm>({ code: '', name: '', email: '', password: '' });
  const [errors, setErrors] = useState<JoinErrors>({});
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const code = useCodeCheck(form.code);

  /** Puts the server's answer under the field it is about. */
  const refused = (failure: unknown) => {
    const code = failure instanceof ServerRefusal ? failure.code : null;
    const field = code?.startsWith('code_') ? 'code' : code ? fieldFor[code] : undefined;
    const text = code ? message(code) : messageFor(failure);
    if (field) {
      setConsent(false);
      setErrors({ [field]: text });
    } else {
      setError(text);
      if (!consent) setErrors({ password: text });
    }
  };

  const next = async () => {
    const found = problems(form);
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      // Already asked while you typed. Joining checks it again on the server.
      if (code.status !== 'ok') await checkCode(form.code);
      setConsent(true);
    } catch (failure) {
      refused(failure);
    }
    setBusy(false);
  };

  const agree = async () => {
    setBusy(true);
    setError(null);
    try {
      await join({ ...form, name: form.name.trim(), email: form.email.trim() });
      router.replace('/');
    } catch (failure) {
      refused(failure);
      setBusy(false);
    }
  };

  if (consent) return <ConsentView busy={busy} error={error} onAgree={agree} onRefuse={() => setConsent(false)} />;
  return (
    <JoinView
      form={form}
      errors={{ ...errors, code: errors.code ?? (code.status === 'bad' ? code.error : undefined) }}
      code={code.status === 'checking' || code.status === 'ok' ? code.status : undefined}
      busy={busy}
      onChange={(field, value) => {
        setForm((old) => ({ ...old, [field]: value }));
        setErrors((old) => ({ ...old, [field]: undefined }));
      }}
      onNext={next}
      onBack={() => router.back()}
    />
  );
}
