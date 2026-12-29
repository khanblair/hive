import { X } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group } from '../../components/ui/group';
import { IconButton } from '../../components/ui/icon-button';
import { Sheet } from '../../components/ui/sheet';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';

type InterestsProps = {
  topics: { id: string; name: string }[];
  chosen: string[];
  onToggle: (id: string, on: boolean) => void;
  onClose: () => void;
};

export function InterestsSheet({ topics, chosen, onToggle, onClose }: InterestsProps) {
  const t = useTheme();
  return (
    <Sheet title="Interests" onClose={onClose}>
      <View style={{ paddingBottom: 8 }}>
        <Group>
          {topics.map((topic) => (
            <View
              key={topic.id}
              style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(6), paddingLeft: 16, paddingRight: 14 }}
            >
              <Txt style={{ flex: 1 }}>{topic.name}</Txt>
              <Switch
                label={`${topic.name}, ${chosen.includes(topic.id) ? 'on' : 'off'}`}
                value={chosen.includes(topic.id)}
                onChange={(on) => onToggle(topic.id, on)}
              />
            </View>
          ))}
        </Group>
      </View>
    </Sheet>
  );
}

type OpinionsProps = { opinions: string[]; onChange: (opinions: string[]) => void; onClose: () => void };

const most = 20;

export function OpinionsSheet({ opinions, onChange, onClose }: OpinionsProps) {
  const t = useTheme();
  return (
    <Sheet title="Opinions" onClose={onClose}>
      <ScrollView style={{ maxHeight: 320 }} keyboardShouldPersistTaps="handled">
        {opinions.length ? null : (
          <Txt variant="subheadline" tone="textMuted" align="center" style={{ paddingVertical: 8 }}>
            What does this agent think? One line each.
          </Txt>
        )}
        {opinions.map((opinion, i) => (
          // The position is the identity here; the text changes as you type.
          <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: t.v(10) }}>
            <View style={{ flex: 1 }}>
              <TextField
                label={`Opinion ${i + 1}`}
                value={opinion}
                onChangeText={(value) => onChange(opinions.map((old, j) => (j === i ? value : old)))}
                maxLength={200}
              />
            </View>
            <IconButton icon={X} label={`Remove opinion ${i + 1}`} onPress={() => onChange(opinions.filter((_, j) => j !== i))} />
          </View>
        ))}
      </ScrollView>
      {opinions.length < most ? <Button label="Add opinion" variant="tinted" onPress={() => onChange([...opinions, ''])} /> : null}
    </Sheet>
  );
}
