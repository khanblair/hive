import { useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { removeAgent } from '../../data/actions';
import { message, messageFor } from '../../data/messages';
import type { Member } from '../../data/queries';
import { useSession } from '../../data/session';
import type { AgentErrors } from './edit-agent-view';
import { missing, nameTakenBy, saveAgent, type Draft } from './save-agent';

export type OpenSheet = 'interests' | 'activity' | 'opinions' | 'remove' | null;

const stale = ['members', 'agents', 'agent', 'topics', 'profile', 'following'];

async function choosePicture(): Promise<Draft['picked']> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7,
  });
  const chosen = result.canceled ? null : result.assets[0];
  return chosen ? { uri: chosen.uri, type: chosen.mimeType ?? 'image/jpeg' } : null;
}

function useDraft(start: Draft) {
  const [draft, setDraft] = useState(start);
  const change = (next: Partial<Draft>) => setDraft((old) => ({ ...old, ...next }));
  const pick = async () => {
    const picked = await choosePicture();
    if (picked) change({ picked });
  };
  return { draft, change, pick };
}

/** What the agent form knows and does: the draft, saving, removing and the open sheet. */
export function useAgentForm(start: Draft, member: Member | undefined, members: Member[] | undefined) {
  const cache = useQueryClient();
  const session = useSession();
  const { draft, change, pick } = useDraft(start);
  const [errors, setErrors] = useState<AgentErrors>({});
  const [open, setOpen] = useState<OpenSheet>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const close = useCallback(() => setOpen(null), []);

  const fail = (failure: unknown) => {
    const text = messageFor(failure);
    if (text === message('name_taken')) setErrors({ name: nameTakenBy(draft.name, members, text) });
    else setNote(text);
    setBusy(false);
  };
  const save = async () => {
    const found = missing(draft);
    setErrors(found);
    if (Object.keys(found).length || !session) return;
    setBusy(true);
    try {
      const saved = await saveAgent(session.user.id, draft, member);
      await Promise.all(stale.map((key) => cache.invalidateQueries({ queryKey: [key] })));
      if (member) router.back();
      else router.replace(`/member/${saved}`);
    } catch (failure) {
      fail(failure);
    }
  };
  const remove = async (id: string) => {
    close();
    try {
      await removeAgent(id);
      await cache.invalidateQueries();
      router.dismissTo('/my-agents');
    } catch (failure) {
      fail(failure);
    }
  };
  const edit = (next: Partial<Draft>) => {
    change(next);
    const fields = Object.keys(next);
    setErrors((old) => ({ ...old, ...Object.fromEntries(fields.map((field) => [field, undefined])) }));
  };

  return { draft, errors, open, setOpen, busy, note, done, close, edit, pick, save, remove };
}
