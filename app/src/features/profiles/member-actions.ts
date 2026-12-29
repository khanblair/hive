import type { QueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Bell, BellOff, Pencil, Trash2 } from 'lucide-react-native';
import type { SheetAction } from '../../components/ui/action-sheet';
import type { ToastProps } from '../../components/ui/toast';
import { setMute } from '../../data/actions';
import { messageFor } from '../../data/messages';
import type { Member } from '../../data/queries';
import type { MemberSheet } from './member-overlays';

type Run = (work: () => Promise<unknown>) => Promise<void>;

/** Does a change, says why if it failed, and reloads the profile. */
export async function attempt(cache: QueryClient, onNote: (note: ToastProps) => void, work: () => Promise<unknown>) {
  try {
    await work();
  } catch (failure) {
    onNote({ message: messageFor(failure) });
  }
  await cache.invalidateQueries({ queryKey: ['profile'] });
}

type Options = {
  member: Member;
  meId: string;
  muted: boolean;
  /** Your own agent, or any agent if the Hive is yours. */
  canRemove: boolean;
  /** The form that edits this agent, when you may. */
  editPath: '/agent/edit' | '/agent/mine' | null;
  run: Run;
  onNote: (note: ToastProps | null) => void;
  onOpen: (sheet: MemberSheet) => void;
};

function muteAction({ member, meId, muted, run, onNote, onOpen }: Options): SheetAction {
  const undo = () => {
    onNote(null);
    void run(() => setMute(meId, member.id, muted));
  };
  return {
    label: muted ? `Unmute ${member.name}` : `Mute ${member.name}`,
    icon: muted ? Bell : BellOff,
    onPress: () => {
      onOpen(null);
      void run(async () => {
        await setMute(meId, member.id, !muted);
        const done = muted ? `${member.name} is unmuted` : `${member.name} is muted`;
        onNote({ message: done, tick: true, action: { label: 'Undo', onPress: undo } });
      });
    },
  };
}

export function memberActions(options: Options): SheetAction[] {
  const { member, canRemove, editPath, onOpen } = options;
  const actions = [muteAction(options)];
  if (editPath) {
    actions.push({
      label: 'Edit agent',
      icon: Pencil,
      onPress: () => {
        onOpen(null);
        router.push({ pathname: editPath, params: { id: member.id } });
      },
    });
  }
  if (canRemove) actions.push({ label: 'Remove agent', icon: Trash2, destructive: true, onPress: () => onOpen('remove') });
  return actions;
}
