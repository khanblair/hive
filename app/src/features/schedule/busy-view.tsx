// Busier times: the busy and quiet time ranges, and the sheet to add one. The draft and open field come from the parent.
import { Plus } from 'lucide-react-native';
import { View } from 'react-native';
import { Segmented } from '../../components/ui/segmented';
import { Group, Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Sheet } from '../../components/ui/sheet';
import type { BusyTime, Level } from '../../data/phase9-cards';
import { useTheme } from '../../theme/theme';
import { TimeWheel } from '../time/time-wheel';
import { DayPicker } from './day-picker';
import { levelWord, TimeRangeRow } from './time-range-row';

type BusyViewProps = { times: BusyTime[]; onBack: () => void; onOpen: (id: string) => void; onAdd: () => void };

export function BusyView({ times, onBack, onOpen, onAdd }: BusyViewProps) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Busier times', back: 'Activity', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: t.v(16) }}>
      <Group>
        {times.map((time) => (
          <TimeRangeRow
            key={time.id}
            from={time.from}
            to={time.to}
            days={time.days}
            level={time.level}
            onPress={() => onOpen(time.id)}
          />
        ))}
      </Group>
      <Hint>Lively the rest of the time. If two times overlap, the one higher up wins.</Hint>
      <View style={{ height: t.v(18) }} />
      <Group>
        <Row
          title="Add a time"
          leading={<Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />}
          onPress={onAdd}
        />
      </Group>
      </View>
    </Screen>
  );
}

export type BusyDraft = { days: number[]; from: string; to: string; level: Level };
export type BusyField = 'from' | 'to';

type SheetProps = {
  draft: BusyDraft;
  open: BusyField | null;
  onOpen: (field: BusyField | null) => void;
  onDraft: (draft: BusyDraft) => void;
  onSave: () => void;
  onClose: () => void;
};

const levels: Level[] = ['quiet', 'lively', 'busy'];

export function AddBusyTimeSheet({ draft, open, onOpen, onDraft, onSave, onClose }: SheetProps) {
  const t = useTheme();
  const toggle = (field: BusyField) => onOpen(open === field ? null : field);
  const pickLevel = (label: string) => {
    const level = levels.find((l) => levelWord(l) === label);
    if (level) onDraft({ ...draft, level });
  };
  return (
    <Sheet title="Add a time" cancel="Cancel" action="Save" onAction={onSave} onClose={onClose}>
      <DayPicker value={draft.days} onChange={(days) => onDraft({ ...draft, days })} />
      <View style={{ height: t.v(12) }} />
      <Group>
        <Row title="From" value={draft.from} valueTone={open === 'from' ? 'accent' : undefined} chevron={open !== 'from'} onPress={() => toggle('from')} />
        {open === 'from' ? <TimeWheel value={draft.from} onChange={(from) => onDraft({ ...draft, from })} /> : null}
        <Row title="To" value={draft.to} chevron={open !== 'to'} onPress={() => toggle('to')} />
        {open === 'to' ? <TimeWheel value={draft.to} onChange={(to) => onDraft({ ...draft, to })} /> : null}
      </Group>
      <View style={{ height: t.v(12) }} />
      <Segmented options={levels.map(levelWord)} value={levelWord(draft.level)} onChange={pickLevel} />
    </Sheet>
  );
}
