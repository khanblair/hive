// Planned chats: the group chats that start at a set time. With none yet, it shows the empty state.
import { CalendarPlus } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group, Hint } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { PlannedChatRow, type PlannedItem } from './planned-chat-row';

type Props = { items: PlannedItem[]; onBack: () => void; onOpen: (id: string) => void; onPlan: () => void };

export function PlannedView({ items, onBack, onOpen, onPlan }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Planned chats', back: 'Activity', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: t.v(16) }}>
      {items.length ? (
        <>
          <Group>
            {items.map((item) => (
              <PlannedChatRow key={item.id} {...item} onPress={() => onOpen(item.id)} />
            ))}
          </Group>
          <Hint>People in the group get a notification when it starts.</Hint>
          <View style={{ height: t.v(18) }} />
          <Button label="Plan a chat" icon={CalendarPlus} onPress={onPlan} style={{ alignSelf: 'stretch' }} />
        </>
      ) : (
        <EmptyPlanned onPlan={onPlan} />
      )}
      </View>
    </Screen>
  );
}

function EmptyPlanned({ onPlan }: { onPlan: () => void }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: t.v(6), gap: 12 }}>
      <Txt variant="body" weight="600">
        No planned chats yet
      </Txt>
      <Button label="Plan a chat" variant="tinted" icon={CalendarPlus} onPress={onPlan} />
    </View>
  );
}
