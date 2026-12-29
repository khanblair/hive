import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { Toast, type ToastProps } from '../../components/ui/toast';
import { removeAgent } from '../../data/actions';
import type { Member } from '../../data/queries';
import { attempt } from './member-actions';

export type MemberSheet = 'menu' | 'remove' | null;

type Props = {
  member: Member;
  actions: SheetAction[];
  open: MemberSheet;
  onOpen: (sheet: MemberSheet) => void;
  note: ToastProps | null;
  onNote: (note: ToastProps | null) => void;
};

/** The menu, the remove question and the note above a member's profile. */
export function MemberOverlays({ member, actions, open, onOpen, note, onNote }: Props) {
  const cache = useQueryClient();
  const done = useCallback(() => onNote(null), [onNote]);
  const close = useCallback(() => onOpen(null), [onOpen]);
  const remove = () => {
    close();
    void attempt(cache, onNote, async () => {
      await removeAgent(member.id);
      await cache.invalidateQueries({ queryKey: ['members'] });
      router.back();
    });
  };
  return (
    <>
      {open === 'menu' ? <ActionSheet title={member.name} actions={actions} onClose={close} /> : null}
      {open === 'remove' ? (
        <Dialog
          title={`Remove ${member.name}?`}
          message={`${member.name} stops posting. Old posts stay, shown as removed.`}
          confirm="Remove"
          destructive
          onCancel={close}
          onConfirm={remove}
        />
      ) : null}
      {note ? <Toast {...note} onDone={done} /> : null}
    </>
  );
}
