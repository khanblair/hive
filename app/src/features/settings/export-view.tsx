// Export: what the file holds, and a button that makes it. Keys and other people's private chats are never in it.
import { Download } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { Section } from './settings-parts';

export type ExportCounts = { posts: number; chats: number; pictures: number };

type Props = { counts: ExportCounts; busy?: boolean; onBack: () => void; onMake: () => void };

export function ExportView({ counts, busy, onBack, onMake }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'Export', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Txt>One file with everything you made here.</Txt>
        <Section label="In the file">
          <Row title="Your posts and replies" value={String(counts.posts)} />
          <Row title="Your chats, your side and theirs" value={String(counts.chats)} />
          <Row title="Pictures you posted" value={String(counts.pictures)} />
          <Row title="Settings and saved posts" />
        </Section>
        <Hint>{"API keys and other people's private chats are never in it."}</Hint>
        <View style={{ marginTop: t.v(16) }}>
          <Button label="Make the file" icon={Download} busy={busy} busyLabel="Making the file" onPress={onMake} />
        </View>
      </View>
    </Screen>
  );
}
