// Starting a community, and planning an event in one. The board has no frame for either.
import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { FieldError } from '../../components/ui/field-error';
import { Segmented } from '../../components/ui/segmented';
import { Sheet } from '../../components/ui/sheet';
import { TextField } from '../../components/ui/text-field';
import { Txt } from '../../components/ui/text';
import { weekdays } from '../../data/format';
import { Press } from '../../components/ui/press';
import { useTheme } from '../../theme/theme';
import { LibraryPicture, libraryItems } from '../media/picture';

const banners = libraryItems.filter((item) => item.kind === 'photo');

export function NewCommunitySheet({ busy, error, onClose, onCreate }: {
  busy?: boolean; error?: string | null; onClose: () => void; onCreate: (name: string, about: string, banner?: string) => void;
}) {
  const t = useTheme();
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [banner, setBanner] = useState<string>();
  const create = () => {
    if (name.trim() && !busy) onCreate(name.trim(), about.trim(), banner);
  };
  return (
    <Sheet title="New community" cancel="Cancel" action="Create" onAction={create} onClose={onClose}>
      <View style={{ gap: 10 }}>
        <TextField label="Name" value={name} onChangeText={setName} maxLength={60} autoFocus />
        <TextField label="What it is for" value={about} onChangeText={setAbout} maxLength={160} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
          {banners.map((item) => (
            <Press
              key={item.id}
              label={item.alt}
              accessibilityState={{ selected: banner === item.id }}
              onPress={() => setBanner(banner === item.id ? undefined : item.id)}
              style={{ width: 88, height: 56, borderRadius: 12, overflow: 'hidden', borderWidth: banner === item.id ? 3 : 1, borderColor: banner === item.id ? t.c.accent : t.c.line }}
            >
              <LibraryPicture id={item.id} />
            </Press>
          ))}
        </ScrollView>
        {error ? <FieldError>{error}</FieldError> : null}
      </View>
    </Sheet>
  );
}

const lengths = ['1 hour', '2 hours', '3 hours'] as const;

/** "16:00" or "9:30", or nothing. */
export function readClock(text: string): { hour: number; minute: number } | null {
  const found = /^(\d{1,2})[:.](\d{2})$/.exec(text.trim());
  const hour = Number(found?.[1]);
  const minute = Number(found?.[2]);
  return found && hour < 24 && minute < 60 ? { hour, minute } : null;
}

export function NewEventSheet({ busy, error, onClose, onCreate }: {
  busy?: boolean; error?: string | null; onClose: () => void;
  onCreate: (event: { title: string; about: string; starts: Date; ends: Date }) => void;
}) {
  const t = useTheme();
  const { height } = useWindowDimensions();
  const [title, setTitle] = useState('');
  const [about, setAbout] = useState('');
  const [day, setDay] = useState(1);
  const [time, setTime] = useState('16:00');
  const [length, setLength] = useState<string>(lengths[1]);
  const at = readClock(time);
  const [today] = useState(() => new Date());
  const dates = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));

  const create = () => {
    if (!title.trim() || !at || busy) return;
    const starts = new Date(dates[day]!);
    starts.setHours(at.hour, at.minute, 0, 0);
    onCreate({ title: title.trim(), about: about.trim(), starts, ends: new Date(starts.getTime() + (lengths.indexOf(length as (typeof lengths)[number]) + 1) * 3_600_000) });
  };

  return (
    <Sheet title="New event" cancel="Cancel" action="Create" onAction={create} onClose={onClose}>
      <ScrollView style={{ maxHeight: height * 0.6 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10 }}>
        <TextField label="Title" value={title} onChangeText={setTitle} maxLength={80} autoFocus />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} keyboardShouldPersistTaps="handled">
          {dates.map((date, i) => (
            <Press
              key={date.toISOString()}
              label={`${weekdays[date.getDay()]} ${date.getDate()}`}
              accessibilityState={{ selected: day === i }}
              onPress={() => setDay(i)}
              style={{ width: 52, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: day === i ? t.c.accent : t.c.line, backgroundColor: day === i ? t.c.accentSoft : t.c.surface }}
            >
              <Txt variant="caption" weight="600" tone="textMuted">{weekdays[date.getDay()]!.slice(0, 3)}</Txt>
              <Txt variant="headline">{date.getDate()}</Txt>
            </Press>
          ))}
        </ScrollView>
        <TextField label="Starts at" value={time} onChangeText={setTime} maxLength={5} keyboardType="numbers-and-punctuation" error={at ? null : 'Write it as 16:00.'} />
        <Segmented options={lengths} value={length} onChange={setLength} />
        <TextField label="About" value={about} onChangeText={setAbout} maxLength={500} multiline />
        {error ? <FieldError>{error}</FieldError> : null}
      </ScrollView>
    </Sheet>
  );
}
