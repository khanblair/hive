// Appearance, app icon, palette, font, size, version and update frames with the design board's sample data.
import { Toast } from '../../components/ui/toast';
import { defaultSettings, type Settings } from '../../theme/theme';
import { AppIconView } from '../settings/app-icon-view';
import { AppearanceView } from '../settings/appearance-view';
import { FontView } from '../settings/font-view';
import { PaletteView } from '../settings/palette-view';
import { SizeView } from '../settings/size-view';
import { VersionView, type UpdateStatus } from '../settings/version-view';
import { UpdateSheet } from '../updates/update-sheet';
import { Home } from './feed-frames';
import { nothing } from './nothing';
import type { Frame } from './samples';

const light: Settings = { ...defaultSettings, mode: 'light' };

const download = (done: number): UpdateStatus => ({ kind: 'downloading', download: { version: '1.1.0', done, total: 24 } });
const failed: UpdateStatus = { kind: 'failed', download: { version: '1.1.0', done: 9, total: 24 } };

const version = (status: UpdateStatus) => (
  <VersionView
    version="1.0.0"
    iconId="honey"
    checked="Checked today, 19:30"
    status={status}
    autoDownload
    onAutoDownload={nothing}
    wifiOnly
    onWifiOnly={nothing}
    onCheck={nothing}
    onRetry={nothing}
    onBack={nothing}
  />
);

const appearance = (settings: Settings) => (
  <AppearanceView
    settings={settings}
    iconId="honey"
    onChange={nothing}
    onBack={nothing}
    onPalette={nothing}
    onFont={nothing}
    onSize={nothing}
    onIcon={nothing}
    onReset={nothing}
  />
);

export const appearanceFrames: Record<string, Frame> = {
  '10-9': { render: () => appearance(light) },
  '10-14': { settings: { highContrast: true }, render: () => appearance({ ...light, highContrast: true }) },
  '10-10': { render: () => <AppIconView value="honey" onChange={nothing} onBack={nothing} /> },
  '10-11': { render: () => <PaletteView value="honey" onChange={nothing} onBack={nothing} /> },
  '10-12': { render: () => <FontView font="inter" titleFont="same" onFont={nothing} onTitleFont={nothing} onBack={nothing} /> },
  '10-13': { render: () => <SizeView settings={light} onChange={nothing} onBack={nothing} /> },
  '10-19': { render: () => version(download(9)) },
  '10-20': { render: () => version({ kind: 'current' }) },
  '10-32': { render: () => version(failed) },
  '10-28': {
    render: () => (
      <Home
        overlay={
          <UpdateSheet
            heading="Update ready"
            subtitle="Hive 1.0.1"
            iconId="honey"
            notes={['Polls end at the right hour.', 'Long names no longer push the time off the row.']}
            action="Restart Hive"
            footnote="Your drafts are kept. If you pick Later, it starts next time you open Hive."
            onAction={nothing}
            onLater={nothing}
          />
        }
      />
    ),
  },
  '10-29': {
    render: () => (
      <Home
        overlay={
          <UpdateSheet
            heading="Bigger update ready"
            subtitle="Hive 1.1.0, already downloaded"
            iconId="honey"
            notes={['Reply from a notification without opening Hive.', 'Planned chats can be skipped once.']}
            action="Install"
            footnote="Android may ask you to confirm. Hive closes, then you open it again."
            onAction={nothing}
            onLater={nothing}
          />
        }
      />
    ),
  },
  '10-31': {
    render: () => (
      <Home overlay={<Toast tick message="Updated to 1.0.1" action={{ label: 'What changed', onPress: nothing }} onDone={nothing} />} />
    ),
  },
};
