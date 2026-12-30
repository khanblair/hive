// One time, picked in a sheet and kept on Save.
import { useState } from 'react';
import { Sheet } from '../../components/ui/sheet';
import { TimeWheel } from './time-wheel';

type Props = { title: string; value: string; onSave: (value: string) => void; onClose: () => void };

export function TimeSheet({ title, value, onSave, onClose }: Props) {
  const [picked, setPicked] = useState(value);
  return (
    <Sheet title={title} cancel="Cancel" action="Save" onAction={() => onSave(picked)} onClose={onClose}>
      <TimeWheel value={picked} onChange={setPicked} />
    </Sheet>
  );
}
