// How a planned chat's days and dates are said.
import { day, weekdays } from '../../data/format';
import type { PlannedChat } from '../../data/phase9-cards';
import { daysLabel } from './day-picker';

/** "Fridays" for one day, otherwise the days in words. */
export const everyDay = (days: number[]): string => (days.length === 1 ? `${weekdays[days[0]! % 7]}s` : daysLabel(days));

/** A time on the phone's own date, as 2027-01-08. */
export function dateKey(at: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
}

/** The date being skipped, while it is still to come. */
export const skipping = (planned: PlannedChat, now = new Date()): string | null =>
  planned.skip && planned.skip >= dateKey(now) ? planned.skip : null;

export function plannedLine(planned: PlannedChat): string {
  const line = `${everyDay(planned.days)} at ${planned.starts}, ${planned.minutes} min`;
  if (planned.paused) return `${line}. Paused`;
  return planned.next ? `${line}. Next: ${day(planned.next)}` : line;
}
