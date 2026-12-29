import { useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../components/ui/toast';
import { updateProfile, uploadPicture } from '../data/actions';
import { message, messageFor } from '../data/messages';
import { useMe, type Member } from '../data/queries';
import { useSession } from '../data/session';
import { EditProfileView } from '../features/profiles/edit-profile-view';
import { Loading } from '../features/shell/status';

export default function EditProfile() {
  const { me } = useMe();
  return me ? <Form me={me} /> : <Loading />;
}

function Form({ me }: { me: Member }) {
  const cache = useQueryClient();
  const session = useSession();
  const [form, setForm] = useState({ name: me.name, bio: me.bio, mood: me.mood ?? '' });
  const [picked, setPicked] = useState<{ uri: string; type: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const done = useCallback(() => setNote(null), []);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    const chosen = result.canceled ? null : result.assets[0];
    if (chosen) setPicked({ uri: chosen.uri, type: chosen.mimeType ?? 'image/jpeg' });
  };

  const save = async () => {
    if (!form.name.trim()) return setError('Type your name.');
    if (!session) return;
    setBusy(true);
    setError(null);
    try {
      const picture_path = picked ? await uploadPicture(session.user.id, picked.uri, picked.type) : me.picture_path;
      await updateProfile(me.id, {
        name: form.name.trim(), bio: form.bio.trim(), mood: form.mood.trim() || null, picture_path,
      });
      await cache.invalidateQueries({ queryKey: ['members'] });
      router.back();
    } catch (failure) {
      const text = messageFor(failure);
      if (text === message('name_taken')) setError(text);
      else setNote(text);
      setBusy(false);
    }
  };

  return (
    <EditProfileView
      form={form}
      face={picked ? null : me.face}
      uri={picked?.uri ?? me.uri}
      error={error}
      busy={busy}
      overlay={note ? <Toast message={note} onDone={done} /> : null}
      onChange={(field, value) => {
        setForm((old) => ({ ...old, [field]: value }));
        setError(null);
      }}
      onPicture={() => void pick()}
      onSave={() => void save()}
      onBack={() => router.back()}
    />
  );
}
