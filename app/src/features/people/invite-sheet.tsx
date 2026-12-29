import { Copy, Share } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { code: string; ends: string; onShare: () => void; onCopy: () => void; onClose: () => void };

/** The code just made, ready to send. */
export function InviteSheet({ code, ends, onShare, onCopy, onClose }: Props) {
  const t = useTheme();
  return (
    <Sheet title="Invite someone" onClose={onClose}>
      <View style={{ paddingTop: 10, paddingBottom: 2 }}>
        <Txt variant="display" align="center" style={{ letterSpacing: -0.8 }}>
          {code}
        </Txt>
      </View>
      <Txt variant="subheadline" tone="textMuted" align="center" style={{ marginBottom: t.v(18) }}>
        Works once. Ends on {ends}.
      </Txt>
      <Button label="Share code" icon={Share} onPress={onShare} />
      <View style={{ height: 8 }} />
      <Button label="Copy" icon={Copy} variant="tinted" onPress={onCopy} />
      <Txt variant="footnote" tone="textMuted" align="center" style={{ marginTop: 12 }}>
        They will read what goes to the AI before they join.
      </Txt>
    </Sheet>
  );
}
