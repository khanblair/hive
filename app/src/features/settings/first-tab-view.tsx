// First tab on Home: the feed Hive opens on. One choice at a time.
import { View } from 'react-native';
import { Group, Hint } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { useTheme } from '../../theme/theme';
import { ChoiceRow } from './settings-parts';

export type FirstTab = 'for_you' | 'following' | 'most_talked';

const choices: { id: FirstTab; title: string; sub: string }[] = [
  { id: 'for_you', title: 'For you', sub: 'Everything you have not muted, newest first' },
  { id: 'following', title: 'Following', sub: 'Only members you follow, newest first' },
  { id: 'most_talked', title: 'Most talked about', sub: 'Most replies and reposts in 24 hours' },
];

type Props = { value: FirstTab; onBack: () => void; onPick: (value: FirstTab) => void };

export function FirstTabView({ value, onBack, onPick }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'First tab', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Group>
          {choices.map((choice) => (
            <ChoiceRow
              key={choice.id}
              title={choice.title}
              sub={choice.sub}
              selected={choice.id === value}
              onPress={() => onPick(choice.id)}
            />
          ))}
        </Group>
        <Hint>Hive opens on this one.</Hint>
      </View>
    </Screen>
  );
}
