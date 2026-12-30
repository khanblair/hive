// One time range as a row: "18:00 to 22:00", the days it runs, and its level (Quiet, Lively or Busy).
import { Row } from '../../components/ui/group';
import type { Level } from '../../data/phase9-cards';
import { daysLabel } from './day-picker';

export const levelWord = (level: Level) => level.charAt(0).toUpperCase() + level.slice(1);

type Props = { from: string; to: string; days: number[]; level: Level; onPress?: () => void };

export function TimeRangeRow({ from, to, days, level, onPress }: Props) {
  return <Row title={`${from} to ${to}`} sub={daysLabel(days)} value={levelWord(level)} chevron onPress={onPress} />;
}
