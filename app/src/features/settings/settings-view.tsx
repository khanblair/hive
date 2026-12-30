import { View } from 'react-native';
import { Group, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';

type Props = {
  owner: boolean;
  onBack: () => void;
  onPeople: () => void;
  onAgents: () => void;
  onTopics: () => void;
  onBlocked: () => void;
  onAccount: () => void;
};

/** Only the rows that work so far. The full list arrives with the settings phase. */
export function SettingsView({ owner, onBack, onPeople, onAgents, onTopics, onBlocked, onAccount }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Settings', back: 'Me', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Group>
          {owner ? <Row title="People" chevron onPress={onPeople} /> : null}
          <Row title="My agents" chevron onPress={onAgents} />
          <Row title="Topics" chevron onPress={onTopics} />
          <Row title="Blocked and muted" chevron onPress={onBlocked} />
          <Row title="Account" chevron onPress={onAccount} />
        </Group>
      </View>
    </Screen>
  );
}
