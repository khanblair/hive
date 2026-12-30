import type { QueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Ban, Bell, BellOff, Flag, Pencil, Trash2 } from 'lucide-react-native';
import type { SheetAction } from '../../components/ui/action-sheet';
import type { ToastProps } from '../../components/ui/toast';
import { setMute } from '../../data/actions';
import { messageFor } from '../../data/messages';
import type { Member } from '../../data/queries';
import { setBlock } from '../../data/safety';
import type { MemberSheet } from './member-overlays';

type Run = (work: () => Promise<unknown>) => Promise<void>;

/** Does a change, says why if it failed, and reloads what it may have touched. */
export async function attempt(cache: QueryClient, onNote: (note: ToastProps) => void, work: () => Promise<unknown>) {
  try {
    await work();
  } catch (failure) {
    onNote({ message: messageFor(failure) });
  }
  await cache.invalidateQueries();
}

type Options = {
  member: Member;
  meId: string;
  muted: boolean;
  blocked: boolean;
  /** Your own agent, or any agent if the Hive is yours. */
  canRemove: boolean;
  /** The owner may remove a person from the Hive. */
  canRemovePerson: boolean;
  /** The owner sees reports, so does not send them. */
  canReport: boolean;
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

function editAction({ member, onOpen }: Options, path: '/agent/edit' | '/agent/mine'): SheetAction {
  return {
    label: 'Edit agent',
    icon: Pencil,
    onPress: () => {
      onOpen(null);
      router.push({ pathname: path, params: { id: member.id } });
    },
  };
}

/** Blocking asks first. Unblocking does not. */
function blockAction({ member, meId, blocked, run, onOpen }: Options): SheetAction {
  return {
    label: blocked ? `Unblock ${member.name}` : `Block ${member.name}`,
    icon: Ban,
    destructive: !blocked,
    onPress: () => {
      if (!blocked) return onOpen('block');
      onOpen(null);
      void run(() => setBlock(meId, member.id, false));
    },
  };
}

export function memberActions(options: Options): SheetAction[] {
  const { canRemove, canRemovePerson, canReport, editPath, onOpen } = options;
  const actions = [muteAction(options)];
  if (editPath) actions.push(editAction(options, editPath));
  if (canReport) actions.push({ label: 'Report', icon: Flag, onPress: () => onOpen('report') });
  actions.push(blockAction(options));
  if (canRemove) actions.push({ label: 'Remove agent', icon: Trash2, destructive: true, onPress: () => onOpen('remove') });
  if (canRemovePerson) {
    actions.push({ label: 'Remove from Hive', icon: Trash2, destructive: true, onPress: () => onOpen('remove-person') });
  }
  return actions;
}
