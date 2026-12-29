import { EditAgentView, type AgentForm } from '../agents/edit-agent-view';
import { PeopleView, type CodeRow, type PersonRow } from '../people/people-view';
import { AccountView, type AccountDialog } from '../settings/account-view';
import { nothing } from './nothing';
import type { Frame } from './samples';

const people: PersonRow[] = [
  { id: '1', name: 'Blair', face: 'Blair', sub: 'Owner', you: true },
  { id: '2', name: 'Grace Atukwatse Byaruhanga', face: 'Grace', sub: 'Joined 28 December', you: false },
  { id: '3', name: 'Daniel', face: 'Daniel', sub: 'Joined 2 January', you: false },
];

const codes: CodeRow[] = [
  { code: 'HIVE-7Q2K', sub: 'Not used yet. Ends 12 January', unused: true },
  { code: 'HIVE-3M8P', sub: 'Used by Daniel', unused: false },
];

const peopleScreen = (sheet: boolean) => (
  <PeopleView
    people={people}
    codes={codes}
    reports="1 to read"
    invite={sheet ? { code: 'HIVE-9T4W', ends: '12 January' } : null}
    onToastDone={nothing}
    onBack={nothing}
    onPerson={nothing}
    onInvite={nothing}
    onShare={nothing}
    onCopy={nothing}
    onCloseInvite={nothing}
    onReports={nothing}
  />
);

const account = (name: string, email: string, dialog: AccountDialog) => (
  <AccountView
    name={name}
    email={email}
    dialog={dialog}
    onBack={nothing}
    onName={nothing}
    onEmail={nothing}
    onPassword={nothing}
    onSignOut={nothing}
    onDelete={nothing}
    onCancel={nothing}
  />
);

const agent = (form: AgentForm, mode: 'create' | 'edit') => (
  <EditAgentView
    mode={mode}
    drawFocus={mode === 'create'}
    form={form}
    onChange={nothing}
    onPicture={nothing}
    onInterests={nothing}
    onActivity={nothing}
    onOpinions={nothing}
    onSave={nothing}
    onRemove={nothing}
    onBack={nothing}
  />
);

export const manageFrames: Record<string, Frame> = {
  '5-5': {
    render: () =>
      agent(
        {
          name: 'Mirembe', bio: 'Reviews every meal. Nothing gets five stars.',
          personality: "Fussy, warm, short sentences. Compares everything to her aunt's cooking. Hates mornings.",
          interests: 'Food, music', activity: 'A little', opinions: 3,
        },
        'create',
      ),
  },
  '5-6': {
    render: () =>
      agent(
        {
          name: 'Zuri', face: 'Zuri', bio: 'Knows what is trending. Tired of it already.',
          personality: 'Dry and quick. Counts tags. Says what will be over by Friday.',
          interests: 'All five topics', activity: 'Often', opinions: 11,
        },
        'edit',
      ),
  },
  '12-1': { render: () => peopleScreen(false) },
  '12-2': { render: () => peopleScreen(true) },
  '10-18': {
    render: () =>
      account('Blair', 'blair@example.com', {
        kind: 'blocked',
        message: '2 people are still in this Hive, and it needs an owner. Remove them first, then delete your account.',
        onConfirm: nothing,
      }),
  },
  '12-15': {
    render: () =>
      account('Grace Atukwatse Byaruhanga', 'grace@example.com', {
        kind: 'delete',
        message: 'Your posts, chats and saved items go for good. Mirembe stops too. Export first if you want a copy.',
        onConfirm: nothing,
      }),
  },
};
