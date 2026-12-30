// Alert settings: which alerts reach you, the daily summary time, and quiet hours.
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { useTheme } from '../../theme/theme';

export type AlertSwitch = 'replies' | 'messages' | 'planned' | 'quiet';

type Props = {
  replies: boolean;
  messages: boolean;
  planned: boolean;
  /** "HH:MM" for the daily summary. */
  summaryAt: string;
  quiet: boolean;
  quietFrom: string;
  quietTo: string;
  onBack: () => void;
  onSwitch: (key: AlertSwitch, value: boolean) => void;
  onPickSummary: () => void;
  onPickQuietFrom: () => void;
  onPickQuietTo: () => void;
  overlay?: ReactNode;
};

/** A row with a switch at the end. The title is read out with the switch. */
function SwitchRow({ title, value, onChange }: { title: string; value: boolean; onChange: (value: boolean) => void }) {
  return <Row title={title} trailing={<Switch value={value} label={title} onChange={onChange} />} />;
}

export function AlertSettingsView({ overlay, onBack, onSwitch, onPickSummary, onPickQuietFrom, onPickQuietTo, ...p }: Props) {
  const t = useTheme();
  const side = { marginHorizontal: 16 };
  return (
    <Screen tab="Me" nav={{ title: 'Alerts', back: 'Settings', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(18) }}>
        <GroupLabel>Send me</GroupLabel>
        <View style={side}>
          <Group>
            <SwitchRow title="Replies and tags" value={p.replies} onChange={(v) => onSwitch('replies', v)} />
            <SwitchRow title="Messages" value={p.messages} onChange={(v) => onSwitch('messages', v)} />
            <SwitchRow title="Planned chats" value={p.planned} onChange={(v) => onSwitch('planned', v)} />
            <Row title="What you missed, daily" value={p.summaryAt} chevron onPress={onPickSummary} />
          </Group>
        </View>
        <View style={[side, { marginTop: t.v(20) }]}>
          <Group>
            <SwitchRow title="Quiet hours" value={p.quiet} onChange={(v) => onSwitch('quiet', v)} />
            {p.quiet ? <Row title="From" value={p.quietFrom} chevron onPress={onPickQuietFrom} /> : null}
            {p.quiet ? <Row title="To" value={p.quietTo} chevron onPress={onPickQuietTo} /> : null}
          </Group>
        </View>
      </View>
    </Screen>
  );
}
