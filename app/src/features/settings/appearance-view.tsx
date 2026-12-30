// Appearance page: a sample post and message, the theme choice, and links to the pickers.
import { View } from 'react-native';
import { Group, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Segmented } from '../../components/ui/segmented';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme, type Settings } from '../../theme/theme';
import { AppearancePreview } from './appearance-preview';
import { IconTile, iconFor } from './app-icon-view';
import { fontLabels } from './font-picker';
import { LinkRow } from './link-row';
import { paletteLabels } from './palette-picker';

const modes = [
  { label: 'Follow phone', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
] as const;

function ThemeChoice({ mode, onChange }: { mode: Settings['mode']; onChange: (mode: Settings['mode']) => void }) {
  const t = useTheme();
  const label = modes.find((m) => m.value === mode)?.label ?? modes[0].label;
  return (
    <View style={{ paddingTop: t.v(12), paddingBottom: t.v(10), paddingLeft: 16, paddingRight: 14 }}>
      <Txt style={{ marginBottom: 8 }}>Theme</Txt>
      <Segmented options={modes.map((m) => m.label)} value={label} onChange={(picked) => onChange(modes.find((m) => m.label === picked)?.value ?? 'system')} />
    </View>
  );
}

type Props = {
  settings: Settings;
  iconId: string;
  onChange: (patch: Partial<Settings>) => void;
  onBack: () => void;
  onPalette: () => void;
  onFont: () => void;
  onSize: () => void;
  onIcon: () => void;
  onReset: () => void;
};

export function AppearanceView({ settings, iconId, onChange, onBack, onPalette, onFont, onSize, onIcon, onReset }: Props) {
  const t = useTheme();
  const sized = settings.textSize === 1 && settings.spacing === 1 && settings.buttonSize === 48 && settings.corners === 'rounded';
  return (
    <Screen tab="Me" nav={{ title: 'Appearance', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(14), paddingHorizontal: 16 }}>
        <AppearancePreview />
        <View style={{ height: t.v(14) }} />
        <Group>
          <ThemeChoice mode={settings.mode} onChange={(mode) => onChange({ mode })} />
          <LinkRow title="Palette" value={paletteLabels[settings.palette]} chevron onPress={onPalette} />
          <LinkRow title="Font" value={fontLabels[settings.font]} chevron onPress={onFont} />
          <LinkRow title="Size and corners" value={sized ? 'Default' : 'Custom'} chevron onPress={onSize} />
          <LinkRow title="App icon" trailing={<IconTile icon={iconFor(iconId)} size={34} />} chevron onPress={onIcon} />
          <Row
            title="High contrast"
            trailing={<Switch label="High contrast" value={settings.highContrast} onChange={(highContrast) => onChange({ highContrast })} />}
          />
          <Row
            title="Vibration on taps"
            trailing={<Switch label="Vibration on taps" value={settings.haptics} onChange={(haptics) => onChange({ haptics })} />}
          />
        </Group>
        <View style={{ height: t.v(14) }} />
        <Group>
          <LinkRow title="Reset appearance" danger onPress={onReset} />
        </Group>
      </View>
    </Screen>
  );
}
