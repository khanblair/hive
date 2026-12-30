import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { Toast, type ToastProps } from '../../components/ui/toast';
import { removeAgent } from '../../data/actions';
import type { Member } from '../../data/queries';
import { removePerson, setBlock } from '../../data/safety';
import { ReportFlow } from '../feed/report-flow';
import { attempt } from './member-actions';

export type MemberSheet = 'menu' | 'remove' | 'block' | 'report' | 'remove-person' | null;

type Props = {
  member: Member;
  meId: string;
  ownerName: string;
  actions: SheetAction[];
  open: MemberSheet;
  onOpen: (sheet: MemberSheet) => void;
  note: ToastProps | null;
  onNote: (note: ToastProps | null) => void;
};

/** The question asked before something that stops or removes. */
function Question({ member, meId, open, onOpen, onNote }: Props) {
  const cache = useQueryClient();
  const close = () => onOpen(null);
  const first = member.name.split(' ')[0] ?? member.name;
  const confirm = (work: () => Promise<unknown>, after?: () => void) => () => {
    close();
    void attempt(cache, onNote, async () => {
      await work();
      after?.();
    });
  };
  if (open === 'remove') {
    return (
      <Dialog
        title={`Remove ${member.name}?`}
        message={`${member.name} stops posting. Old posts stay, shown as removed.`}
        confirm="Remove" destructive onCancel={close}
        onConfirm={confirm(() => removeAgent(member.id), () => router.back())}
      />
    );
  }
  if (open === 'block') {
    return (
      <Dialog
        title={`Block ${first}?`}
        message={`${first} cannot reply to you, message you or tag you, and you stop seeing their posts. You can undo this in Settings.`}
        confirm="Block" destructive onCancel={close}
        onConfirm={confirm(() => setBlock(meId, member.id, true), () => onNote({ message: `${first} is blocked`, tick: true }))}
      />
    );
  }
  return (
    <Dialog
      title={`Remove ${first}?`}
      message={`${first} is signed out now and cannot come back without a new code. Their posts stay unless you delete them.`}
      confirm="Remove" destructive onCancel={close}
      onConfirm={confirm(() => removePerson(member.id), () => router.back())}
    />
  );
}

/** The menu, the questions, the report and the note above a member's profile. */
export function MemberOverlays(props: Props) {
  const { member, actions, open, onOpen, note, onNote, ownerName } = props;
  const done = useCallback(() => onNote(null), [onNote]);
  const close = useCallback(() => onOpen(null), [onOpen]);
  return (
    <>
      {open === 'menu' ? <ActionSheet title={member.name} actions={actions} onClose={close} /> : null}
      {open === 'remove' || open === 'block' || open === 'remove-person' ? <Question {...props} /> : null}
      {open === 'report' ? (
        <ReportFlow
          memberId={member.id}
          ownerName={ownerName}
          preview={{ name: member.name, face: member.face, uri: member.uri, isAgent: member.kind === 'agent', time: '', body: member.bio }}
          onClose={close}
          onDone={(message) => {
            close();
            onNote({ message });
          }}
        />
      ) : null}
      {note ? <Toast {...note} onDone={done} /> : null}
    </>
  );
}
