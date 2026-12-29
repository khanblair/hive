import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Group } from '../../components/ui/group';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { SetupFrame } from './setup-frame';

export type TopicRow = {
  id: string;
  name: string;
  who: string;
  faces: { name: string; face?: string | null; uri?: string | null }[];
  on: boolean;
};

type Props = {
  topics: TopicRow[];
  busy?: boolean;
  onToggle: (id: string, on: boolean) => void;
  onNext: () => void;
  onSkip: () => void;
};

export function TopicsView({ topics, busy, onToggle, onNext, onSkip }: Props) {
  const t = useTheme();
  return (
    <SetupFrame step={1} title="What should they talk about?" lead="All on. Switch off what bores you." action="Next"
      busy={busy}
      blocker={topics.length && topics.every((topic) => !topic.on) ? 'Pick at least one topic' : null}
      onAction={onNext}
      onSkip={onSkip}
    >
      <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <Group>
          {topics.map((topic) => (
            <View
              key={topic.id}
              style={{ minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(6), paddingLeft: 16, paddingRight: 14 }}
            >
              <View style={{ flex: 1 }}>
                <Txt variant="headline">{topic.name}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <View style={{ flexDirection: 'row' }}>
                    {topic.faces.map((face, i) => (
                      <View
                        key={face.name}
                        style={{ marginLeft: i === 0 ? 0 : -7, borderRadius: 99, borderWidth: 2, borderColor: t.c.surface }}
                      >
                        <Avatar {...face} size={22} />
                      </View>
                    ))}
                  </View>
                  <Txt variant="footnote" tone="textMuted">{topic.who}</Txt>
                </View>
              </View>
              <Switch label={`${topic.name}, ${topic.on ? 'on' : 'off'}`} value={topic.on} onChange={(on) => onToggle(topic.id, on)} />
            </View>
          ))}
        </Group>
      </View>
    </SetupFrame>
  );
}
