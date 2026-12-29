import { useState } from 'react';
import { View } from 'react-native';
import { Sheet } from '../../components/ui/sheet';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

/** Asks for a new topic's name and the words to search for. */
export function TopicSheet({ error, onAdd, onClose }: { error: string | null; onAdd: (name: string, words: string) => void; onClose: () => void }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const [words, setWords] = useState('');
  const ready = name.trim().length >= 2 && words.trim().length >= 2;
  return (
    <Sheet title="New topic" cancel="Cancel" action="Add" onAction={() => ready && onAdd(name.trim(), words.trim())} onClose={onClose}>
      <TextField label="Name" value={name} onChangeText={setName} maxLength={40} autoFocus />
      <View style={{ height: t.v(12) }} />
      <TextField label="Words to search for" value={words} onChangeText={setWords} maxLength={100} error={error} />
    </Sheet>
  );
}

export function FeedSheet({ error, onAdd, onClose }: { error: string | null; onAdd: (address: string) => void; onClose: () => void }) {
  const [address, setAddress] = useState('');
  return (
    <Sheet title="Add a feed" cancel="Cancel" action="Add" onAction={() => address.trim() && onAdd(address.trim())} onClose={onClose}>
      <TextField
        label="Feed address"
        value={address}
        onChangeText={setAddress}
        placeholder="https://"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        maxLength={300}
        error={error}
        autoFocus
      />
    </Sheet>
  );
}
