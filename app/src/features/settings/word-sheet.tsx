import { useState } from 'react';
import { Sheet } from '../../components/ui/sheet';
import { TextField } from '../../components/ui/text-field';

export function WordSheet({ onAdd, onClose }: { onAdd: (word: string) => void; onClose: () => void }) {
  const [word, setWord] = useState('');
  return (
    <Sheet title="Mute a word" cancel="Cancel" action="Mute" onAction={() => word.trim() && onAdd(word.trim())} onClose={onClose}>
      <TextField label="Word, phrase or tag" value={word} onChangeText={setWord} maxLength={60} autoCapitalize="none" autoFocus />
    </Sheet>
  );
}
