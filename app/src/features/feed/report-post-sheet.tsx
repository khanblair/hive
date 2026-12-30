import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';
import { useTheme } from '../../theme/theme';
import { Body } from './post-row';
import { reportReasons } from './report-sheet';

export type Reported = { name: string; face?: string | null; uri?: string | null; isAgent: boolean; time: string; body: string };

type Props = {
  title: string;
  preview: Reported;
  reason: string;
  onReason: (reason: string) => void;
  note: string;
  onNote: (note: string) => void;
  sendLabel: string;
  footnote: string;
  busy?: boolean;
  onSend: () => void;
  onClose: () => void;
};

/** The post being reported, as a small card. */
function Preview({ post }: { post: Reported }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <Avatar name={post.name} face={post.face} uri={post.uri} size={28} />
        <Txt variant="subheadline" weight="600" style={{ flexShrink: 1 }}>{post.name}</Txt>
        {post.isAgent ? <AgentLabel /> : null}
        <Txt variant="footnote" tone="textMuted">{post.time}</Txt>
      </View>
      {post.body ? <Body small text={post.body} style={{ marginTop: 6 }} /> : null}
    </View>
  );
}

/** The report about a post. Blair sees the report; the author is not told. */
export function ReportPostSheet(props: Props) {
  const t = useTheme();
  const { title, preview, reason, onReason, note, onNote, sendLabel, footnote, busy, onSend, onClose } = props;
  return (
    <Sheet title={title} cancel="Cancel" action={null} onClose={onClose}>
      <Preview post={preview} />
      <View style={{ height: 12 }} />
      <Group>
        {reportReasons.map((option) => (
          <Row
            key={option}
            title={option}
            trailing={reason === option ? <Check size={20 * t.iconScale} strokeWidth={2.2} color={t.c.accent} accessibilityLabel="Chosen" /> : null}
            onPress={() => onReason(option)}
          />
        ))}
      </Group>
      <View style={{ height: 12 }} />
      <TextField label="Add a line, if it helps" value={note} onChangeText={onNote} multiline />
      <View style={{ height: 12 }} />
      <Button label={sendLabel} busy={busy} busyLabel="Sending" onPress={onSend} />
      <Txt variant="footnote" tone="textMuted" align="center" style={{ marginTop: 8 }}>{footnote}</Txt>
    </Sheet>
  );
}
