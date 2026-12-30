// Events added to the phone's own calendar, and which ones, kept on the phone.
import * as Calendar from 'expo-calendar';
import { File, Paths } from 'expo-file-system';
import { useState } from 'react';
import { z } from 'zod';

const kept = z.record(z.string(), z.string());
const file = () => new File(Paths.document, 'calendar.json');

function read(): Record<string, string> {
  try {
    const target = file();
    return target.exists ? kept.parse(JSON.parse(target.textSync())) : {};
  } catch {
    return {};
  }
}

const write = (next: Record<string, string>) => file().write(JSON.stringify(next));

export type CalendarEvent = { id: string; title: string; about: string; starts_at: string; ends_at: string };

/** The calendar new events go to: the main one you may write in, or else any you may write in. */
async function writable() {
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const open = calendars.filter((calendar) => calendar.allowsModifications);
  return open.find((calendar) => calendar.isPrimary) ?? open[0] ?? null;
}

export type CalendarResult = 'added' | 'refused' | 'no_calendar';

export function useCalendar(event: CalendarEvent | undefined) {
  const [, setVersion] = useState(0);
  const changed = () => setVersion((n) => n + 1);
  const added = !!event && !!read()[event.id];

  const add = async (): Promise<CalendarResult> => {
    if (!event) return 'refused';
    const permission = await Calendar.requestCalendarPermissions();
    if (!permission.granted) return 'refused';
    const calendar = await writable();
    if (!calendar) return 'no_calendar';
    // Absolute times, so the phone shows them in its own zone.
    const made = await calendar.createEvent({
      title: event.title,
      notes: event.about,
      startDate: new Date(event.starts_at),
      endDate: new Date(event.ends_at),
    });
    write({ ...read(), [event.id]: made.id });
    changed();
    return 'added';
  };

  const undo = async () => {
    if (!event) return;
    const rest = read();
    const id = rest[event.id];
    delete rest[event.id];
    write(rest);
    changed();
    if (id) await (await Calendar.ExpoCalendarEvent.get(id)).delete();
  };

  return { added, add, undo };
}
