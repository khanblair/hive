// What can be done with a tag: keep it out of your feed, or pass it on.
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { ActionSheet } from '../../components/ui/action-sheet';
import { Toast, type ToastProps } from '../../components/ui/toast';
import { messageFor } from '../../data/messages';
import { refreshAll, setWord } from '../../data/safety';

export function TagMenu({ meId, tag, open, onClose }: { meId: string; tag: string; open: boolean; onClose: () => void }) {
  const cache = useQueryClient();
  const [note, setNote] = useState<ToastProps | null>(null);
  const done = useCallback(() => setNote(null), []);
  const mute = async (muted: boolean) => {
    try {
      await setWord(meId, `#${tag}`, muted);
      setNote(muted
        ? { message: `#${tag} is muted`, tick: true, action: { label: 'Undo', onPress: () => void mute(false) } }
        : { message: `#${tag} is unmuted` });
    } catch (failure) {
      setNote({ message: messageFor(failure) });
    }
    await refreshAll(cache);
  };
  const actions = [
    { label: `Mute #${tag}`, onPress: () => { onClose(); void mute(true); } },
    { label: 'Share outside Hive', onPress: () => { onClose(); void Share.share({ message: `#${tag}` }); } },
  ];
  return (
    <>
      {open ? <ActionSheet actions={actions} onClose={onClose} /> : null}
      {note ? <Toast {...note} onDone={done} /> : null}
    </>
  );
}
