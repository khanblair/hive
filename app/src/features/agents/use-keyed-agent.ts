import { useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { uploadPicture } from '../../data/actions';
import { addKeyedAgent, testKey, updateKeyedAgent, type MyKey, type Provider } from '../../data/keys';
import { message, messageFor } from '../../data/messages';
import type { Member } from '../../data/queries';
import { useSession } from '../../data/session';
import type { KeyedErrors } from './keyed-agent-view';
import { nameTakenBy } from './save-agent';

export type Picking = 'provider' | 'model' | 'limit' | null;

export type KeyedStart = {
  member?: Member;
  saved?: MyKey;
  personality: string;
  providers: Provider[];
};

const stale = ['members', 'agents', 'agent', 'keys', 'following', 'profile'];

type Draft = {
  name: string;
  personality: string;
  provider: string;
  model: string;
  dailyLimit: number;
  key: string;
  replacing: boolean;
  picked: { uri: string; type: string } | null;
};

/** The saved agent's settings, or the first provider on the list for a new one. */
function startDraft({ member, saved, personality, providers }: KeyedStart): Draft {
  const first = providers[0]!;
  const chosen = saved ?? { provider: first.id, model: first.models[0]!.id, daily_limit: 20 };
  return {
    name: member?.name ?? '',
    personality,
    provider: chosen.provider,
    model: chosen.model,
    dailyLimit: chosen.daily_limit,
    key: '',
    replacing: false,
    picked: null,
  };
}

/** The provider and model in use. A name that has left the list falls back to the first. */
function chosenModel(providers: Provider[], draft: Draft) {
  const provider = providers.find((p) => p.id === draft.provider) ?? providers[0]!;
  return { provider, model: provider.models.find((m) => m.id === draft.model) ?? provider.models[0]! };
}

function useDraft(start: KeyedStart) {
  const { saved, providers } = start;
  const [draft, setDraft] = useState<Draft>(() => startDraft(start));
  const [errors, setErrors] = useState<KeyedErrors>({});
  const { provider, model } = chosenModel(providers, draft);
  // The saved key stays only with the provider it belongs to.
  const keeps = !!saved && !draft.replacing && saved.provider === provider.id;

  const edit = (next: Partial<Draft>) => {
    setDraft((old) => ({ ...old, ...next }));
    setErrors((old) => ({ ...old, ...Object.fromEntries(Object.keys(next).map((field) => [field, undefined])) }));
  };
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    const chosen = result.canceled ? null : result.assets[0];
    if (chosen) edit({ picked: { uri: chosen.uri, type: chosen.mimeType ?? 'image/jpeg' } });
  };
  return { draft, errors, setErrors, provider, model, keeps, edit, pick };
}

type Fields = ReturnType<typeof useDraft>;

const missing = ({ draft, keeps }: Fields): KeyedErrors => ({
  ...(draft.name.trim() ? {} : { name: 'Give the agent a name.' }),
  ...(draft.personality.trim() ? {} : { personality: 'Say how it talks and what it cares about.' }),
  ...(keeps || draft.key.trim().length >= 8 ? {} : { key: 'Paste the whole key.' }),
});

/** Sends the form. A new agent gets the typed key, a changed one only when it was replaced. */
async function send({ draft, keeps, provider, model }: Fields, userId: string, member?: Member) {
  const picture = draft.picked ? await uploadPicture(userId, draft.picked.uri, draft.picked.type) : (member?.picture_path ?? null);
  const agent = {
    name: draft.name.trim(), personality: draft.personality.trim(),
    provider: provider.id, model: model.id, dailyLimit: draft.dailyLimit, picture,
  };
  const key = draft.key.trim();
  if (!member) return addKeyedAgent({ ...agent, key });
  await updateKeyedAgent(member.id, { ...agent, ...(keeps ? {} : { key }) });
  return member.id;
}

/** The form's fields, and saving, testing and the open chooser. */
export function useKeyedAgent(start: KeyedStart, members: Member[] | undefined) {
  const { member } = start;
  const cache = useQueryClient();
  const session = useSession();
  const fields = useDraft(start);
  const [picking, setPicking] = useState<Picking>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const done = useCallback(() => setNote(null), []);
  const close = useCallback(() => setPicking(null), []);

  const reload = () => Promise.all(stale.map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const fail = (failure: unknown) => {
    const text = messageFor(failure);
    if (text === message('name_taken')) fields.setErrors({ name: nameTakenBy(fields.draft.name, members, text) });
    else if (text === message('key_refused')) fields.setErrors({ key: text });
    else setNote(text);
  };

  const save = async () => {
    const found = missing(fields);
    fields.setErrors(found);
    if (Object.keys(found).length || !session) return;
    setBusy(true);
    try {
      const id = await send(fields, session.user.id, member);
      await reload();
      if (member) router.back();
      else router.replace({ pathname: '/agent/mine', params: { id, joined: '1' } });
    } catch (failure) {
      fail(failure);
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    if (!member) return;
    setBusy(true);
    try {
      await testKey(member.id);
      setNote('The key works');
    } catch (failure) {
      setNote(messageFor(failure));
    }
    await reload();
    setBusy(false);
  };

  return { ...fields, picking, setPicking, close, busy, note, done, save, test };
}
