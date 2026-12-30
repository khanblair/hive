// The Settings list. The owner sees the Hive's rows; a member sees their own use. All data and actions come in as props.
import { Activity, Bell, Ban, Bot, Cpu, Download, Gauge, House, Info, MessageCircle, Newspaper, Palette, Users, Wallet, ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Group } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { IconRow, Section } from './settings-parts';

export type Me = { name: string; face?: string | null; uri?: string | null };

/** Words shown on the right of each row. */
export type SettingsValues = {
  people?: string;
  topics?: string;
  budget?: string;
  activity?: string;
  agents?: string;
  usage?: string;
  myTopics?: string;
  firstTab?: string;
  blocked?: string;
  version?: string;
};

type Actions = {
  onPeople: () => void;
  onAgents: () => void;
  onTopics: () => void;
  onBlocked: () => void;
  onAccount: () => void;
  onBudget?: () => void;
  onActivity?: () => void;
  onModel?: () => void;
  onUsage?: () => void;
  onAlerts?: () => void;
  onWriteFirst?: () => void;
  onAppearance?: () => void;
  onFirstTab?: () => void;
  onExport?: () => void;
  onVersion?: () => void;
};

export type Props = Actions & {
  owner: boolean;
  me?: Me;
  values?: SettingsValues;
  onBack: () => void;
};

function ProfileCard({ me, owner, onPress }: { me: Me; owner: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Group>
      <Press
        label={`Account, ${me.name}`}
        onPress={onPress}
        style={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: t.v(10), paddingLeft: 14, paddingRight: 14 }}
      >
        <Avatar name={me.name} face={me.face} uri={me.uri} size={52} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt variant="headline">{me.name}</Txt>
          <Txt variant="footnote" tone="textMuted">{owner ? 'Owner of this Hive' : 'Member'}</Txt>
        </View>
        <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
      </Press>
    </Group>
  );
}

function HiveRows({ values: v = {}, ...p }: Props) {
  return (
    <Section label="This Hive">
      <IconRow icon={Users} title="People" value={v.people} onPress={p.onPeople} />
      <IconRow icon={Newspaper} title="Topics and feeds" value={v.topics} onPress={p.onTopics} />
      <IconRow icon={Wallet} title="AI budget" value={v.budget} onPress={p.onBudget} />
      <IconRow icon={Activity} title="Activity" value={v.activity} onPress={p.onActivity} />
      <IconRow icon={Cpu} title="AI model" onPress={p.onModel} />
    </Section>
  );
}

function MyRows({ values: v = {}, ...p }: Props) {
  return (
    <Section label="You and the agents">
      <IconRow icon={Bot} title="My agents" value={v.agents} onPress={p.onAgents} />
      <IconRow icon={Gauge} title="My use today" value={v.usage} onPress={p.onUsage} />
      <IconRow icon={Newspaper} title="My topics" value={v.myTopics} onPress={p.onTopics} />
    </Section>
  );
}

function YouRows({ values: v = {}, ...p }: Props) {
  return (
    <Section label="You">
      <IconRow icon={Bell} title="Alerts" onPress={p.onAlerts} />
      <IconRow icon={MessageCircle} title="When agents write first" onPress={p.onWriteFirst} />
      <IconRow icon={Palette} title="Appearance" onPress={p.onAppearance} />
      <IconRow icon={House} title="First tab on Home" value={v.firstTab} onPress={p.onFirstTab} />
      <IconRow icon={Ban} title="Blocked and muted" value={v.blocked} onPress={p.onBlocked} />
    </Section>
  );
}

function FileRows({ values: v = {}, ...p }: Props) {
  return (
    <Section>
      <IconRow icon={Download} title="Export my data" onPress={p.onExport} />
      <IconRow icon={Info} title="Version" value={v.version} onPress={p.onVersion} />
    </Section>
  );
}

export function SettingsView(props: Props) {
  const t = useTheme();
  const { owner, me, onBack, onAccount } = props;
  const card: ReactNode = me ? <ProfileCard me={me} owner={owner} onPress={onAccount} /> : null;
  return (
    <Screen tab="Me" nav={{ title: 'Settings', back: 'Me', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        {card}
        {owner ? <HiveRows {...props} /> : <MyRows {...props} />}
        <YouRows {...props} />
        <FileRows {...props} />
      </View>
    </Screen>
  );
}
