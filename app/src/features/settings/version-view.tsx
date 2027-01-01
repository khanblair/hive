// Version page: the installed version, the state of the next update, the two download switches and a manual check.
import { CircleCheck, RefreshCw } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Group, Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { DownloadRow, FailedDownload, type Download } from '../updates/download-row';
import { IconTile, iconFor } from './app-icon-view';
import { LinkRow } from './link-row';

export type UpdateStatus =
  | { kind: 'current' }
  /** Not checked yet, or the check did not get through: nothing is claimed. */
  | { kind: 'unknown' }
  | { kind: 'downloading'; download: Download }
  | { kind: 'failed'; download: Download };

type Props = {
  version: string;
  iconId: string;
  /** For example "Checked today, 19:30". */
  checked: string;
  status: UpdateStatus;
  autoDownload: boolean;
  onAutoDownload: (on: boolean) => void;
  wifiOnly: boolean;
  onWifiOnly: (on: boolean) => void;
  onCheck: () => void;
  onRetry: () => void;
  onBack: () => void;
  /** The update sheet, or a word about the last check. */
  overlay?: ReactNode;
};

function CurrentLine() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <CircleCheck size={20 * t.iconScale} strokeWidth={2} color={t.c.success} />
      <Txt variant="headline" weight="600">You have the newest version</Txt>
    </View>
  );
}

function StatusBlock({ status, onRetry }: { status: UpdateStatus; onRetry: () => void }) {
  if (status.kind === 'current') return <CurrentLine />;
  if (status.kind === 'unknown') return null;
  if (status.kind === 'failed') return <FailedDownload download={status.download} onRetry={onRetry} />;
  return <DownloadRow download={status.download} />;
}

export function VersionView(props: Props) {
  const t = useTheme();
  const { version, iconId, checked, status, autoDownload, onAutoDownload, wifiOnly, onWifiOnly, onCheck, onRetry, onBack, overlay } = props;
  return (
    <Screen tab="Me" nav={{ title: 'Version', back: 'Settings', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, gap: t.v(18) }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <IconTile icon={iconFor(iconId)} size={84} />
          <View style={{ height: t.v(8) }} />
          <Txt variant="largeTitle">{`Hive ${version}`}</Txt>
          <Txt variant="subheadline" tone="textMuted">{checked}</Txt>
        </View>
        <StatusBlock status={status} onRetry={onRetry} />
        <View>
          <Group>
            <Row title="Download by itself" trailing={<Switch label="Download by itself" value={autoDownload} onChange={onAutoDownload} />} />
            <Row title="Wi-Fi only" trailing={<Switch label="Wi-Fi only" value={wifiOnly} onChange={onWifiOnly} />} />
          </Group>
          <Hint>You always choose when to restart.</Hint>
        </View>
        <Group>
          <LinkRow
            title="Check now"
            leading={<RefreshCw size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />}
            onPress={onCheck}
          />
        </Group>
      </View>
    </Screen>
  );
}
