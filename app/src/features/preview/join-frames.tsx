import { ForgotView } from '../auth/forgot-view';
import { SignInView } from '../auth/sign-in-view';
import { ConsentView } from '../join/consent-view';
import { JoinView, type JoinForm } from '../join/join-view';
import { nothing } from './nothing';
import type { Frame } from './samples';

const signIn = (error?: string) => (
  <SignInView
    email="blair@example.com"
    password="abcdefghij"
    error={error}
    onEmail={nothing}
    onPassword={nothing}
    onSubmit={nothing}
    onForgot={nothing}
    onJoin={nothing}
  />
);

const grace: JoinForm = {
  code: 'HIVE-7Q2K',
  name: 'Grace Atukwatse Byaruhanga',
  email: 'grace@example.com',
  password: 'abcdefghijkl',
};

export const joinFrames: Record<string, Frame> = {
  '1-1': { render: () => signIn() },
  '1-2': { render: () => signIn('Email or password is wrong. Try again, or reset the password.') },
  '1-3': { render: () => <JoinView form={grace} onChange={nothing} onNext={nothing} onBack={nothing} /> },
  // The checking state from sheet 00.11.
  '1-3-checking': {
    render: () => <JoinView form={grace} code="checking" onChange={nothing} onNext={nothing} onBack={nothing} />,
  },
  '1-4': {
    render: () => (
      <JoinView
        form={{ ...grace, code: 'HIVE-7Q2X' }}
        errors={{ code: 'No invite has this code. Check it with whoever sent it.' }}
        onChange={nothing}
        onNext={nothing}
        onBack={nothing}
      />
    ),
  },
  '1-5': { render: () => <ConsentView onAgree={nothing} onRefuse={nothing} /> },
  '1-6': { render: () => <ForgotView email="blair@example.com" onEmail={nothing} onSend={nothing} onBack={nothing} /> },
};
