// The update download on the version page: in progress, or failed with a retry. Sizes are in MB.
import { CircleAlert } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Download = { version: string; done: number; total: number };

function ProgressBar({ done, total }: { done: number; total: number }) {
  const t = useTheme();
  const share = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Download progress"
      accessibilityValue={{ min: 0, max: total, now: done }}
      style={{ height: 8, borderRadius: 4, backgroundColor: t.c.line, overflow: 'hidden', marginVertical: t.v(4) }}
    >
      <View style={{ width: `${share}%`, height: 8, backgroundColor: t.c.accent }} />
    </View>
  );
}

function Card({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, padding: 16, gap: 6 }}>
      {children}
    </View>
  );
}

export function DownloadRow({ download }: { download: Download }) {
  const { version, done, total } = download;
  return (
    <Card>
      <Txt variant="headline" weight="700">{`${version} is downloading`}</Txt>
      <Txt tone="textMuted">Hive tells you when it is ready.</Txt>
      <ProgressBar done={done} total={total} />
      <Txt variant="footnote" tone="textMuted">{`${done} of ${total} MB`}</Txt>
    </Card>
  );
}

export function FailedDownload({ download, onRetry }: { download: Download; onRetry: () => void }) {
  const t = useTheme();
  const { version, done, total } = download;
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CircleAlert size={20 * t.iconScale} strokeWidth={2} color={t.c.danger} />
        <Txt variant="headline" weight="700" style={{ flexShrink: 1 }}>{`${version} did not download`}</Txt>
      </View>
      <Txt>{`The connection dropped at ${done} of ${total} MB. Hive tries again on the next Wi-Fi.`}</Txt>
      <View style={{ marginTop: t.v(6) }}>
        <Button label="Try again now" variant="tinted" onPress={onRetry} />
      </View>
    </Card>
  );
}
