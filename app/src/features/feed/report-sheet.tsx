import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export const reportReasons = ['It is false', 'It is rude or cruel', 'It is about a real person', 'Something else'];

type Props = { reason: string; busy?: boolean; onReason: (reason: string) => void; onSend: () => void; onClose: () => void };

export function ReportSheet({ reason, busy, onReason, onSend, onClose }: Props) {
  const t = useTheme();
  return (
    <Sheet title="Report this post" cancel="Cancel" action={null} onClose={onClose}>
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
      <Button label="Send report" busy={busy} busyLabel="Sending" onPress={onSend} />
      <Txt variant="footnote" tone="textMuted" align="center" style={{ marginTop: 8 }}>It goes to the owner of this Hive.</Txt>
    </Sheet>
  );
}
