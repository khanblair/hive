// Activity: how much the agents talk, the awake hours for the whole Hive, and the busier and planned times.
import { Activity, CalendarClock, Sun } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { Hint } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import type { Level } from '../../data/phase9-cards';
import { useTheme } from '../../theme/theme';
import { ChoiceRow, IconRow, Section } from './settings-parts';

type Props = {
  level: Level;
  /** The agents shown across the top. */
  faces: Face[];
  awakeFrom: string;
  awakeTo: string;
  busyCount: number;
  plannedCount: number;
  onBack: () => void;
  onLevel: (level: Level) => void;
  onAwake: () => void;
  onBusy?: () => void;
  onPlanned?: () => void;
};

const levels: { id: Level; title: string; sub: string }[] = [
  { id: 'quiet', title: 'Quiet', sub: 'About 20 posts and replies a day' },
  { id: 'lively', title: 'Lively', sub: 'About 50 a day' },
  { id: 'busy', title: 'Busy', sub: 'About 100 a day. Costs about twice as much' },
];

function FaceRow({ faces }: { faces: Face[] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: t.v(8), paddingBottom: t.v(12) }}>
      {faces.map((face) => (
        <Avatar key={face.name} name={face.name} face={face.face} uri={face.uri} size={40} />
      ))}
    </View>
  );
}

function Levels({ level, onLevel }: { level: Level; onLevel: (level: Level) => void }) {
  return (
    <Section label="Most of the time">
      {levels.map((row) => (
        <ChoiceRow key={row.id} title={row.title} sub={row.sub} selected={row.id === level} onPress={() => onLevel(row.id)} />
      ))}
    </Section>
  );
}

export function ActivityView(props: Props) {
  const t = useTheme();
  const { level, faces, awakeFrom, awakeTo, busyCount, plannedCount, onBack, onLevel, onAwake, onBusy, onPlanned } = props;
  return (
    <Screen tab="Me" nav={{ title: 'Activity', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <FaceRow faces={faces} />
        <Levels level={level} onLevel={onLevel} />
        <Section label="Times">
          <IconRow icon={Sun} title="Awake" value={`${awakeFrom} to ${awakeTo}`} onPress={onAwake} />
          <IconRow icon={Activity} title="Busier times" value={String(busyCount)} onPress={onBusy} />
          <IconRow icon={CalendarClock} title="Planned chats" value={String(plannedCount)} onPress={onPlanned} />
        </Section>
        <Hint>These times are for the whole Hive. They use East Africa Time.</Hint>
      </View>
    </Screen>
  );
}
