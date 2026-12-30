// App icon page: five looks, one picked. The icon art comes from assets/icons.
import { Check } from 'lucide-react-native';
import { Image, type ImageSourcePropType, View } from 'react-native';
import { Group, Hint } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type AppIcon = { id: string; label: string; note: string; image: ImageSourcePropType };

export const appIcons: AppIcon[] = [
  { id: 'honey', label: 'Honey', note: 'A solid mark on honey', image: require('../../../assets/icons/honey.png') },
  { id: 'paper', label: 'Paper', note: 'Ink outline on paper', image: require('../../../assets/icons/paper.png') },
  { id: 'night', label: 'Night', note: 'A lit comb, for dark home screens', image: require('../../../assets/icons/night.png') },
  { id: 'oneink', label: 'One ink', note: 'Bee stripes in one colour', image: require('../../../assets/icons/oneink.png') },
  { id: 'faces', label: 'Faces', note: 'Two agents, one of them wrong', image: require('../../../assets/icons/faces.png') },
];

/** The look for an id. An unknown id gives Honey. */
export function iconFor(id: string): AppIcon {
  return appIcons.find((icon) => icon.id === id) ?? appIcons[0];
}

/** The icon drawn as a rounded tile of `size` dp. */
export function IconTile({ icon, size }: { icon: AppIcon; size: number }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.23, overflow: 'hidden', boxShadow: `0 0 0 1px ${t.c.line}` }}>
      <Image accessible={false} source={icon.image} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

function IconRow({ icon, on, onPick }: { icon: AppIcon; on: boolean; onPick: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={`${icon.label} icon. ${icon.note}`}
      accessibilityState={{ selected: on }}
      haptic
      onPress={onPick}
      style={{ minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: t.v(10), paddingLeft: 16, paddingRight: 14 }}
    >
      <View style={{ padding: 3, borderRadius: 17, boxShadow: on ? `0 0 0 2.5px ${t.c.accent}` : undefined }}>
        <IconTile icon={icon} size={52} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="headline">{icon.label}</Txt>
        <Txt variant="subheadline" tone="textMuted">{icon.note}</Txt>
      </View>
      {on ? <Check size={20 * t.iconScale} strokeWidth={2.2} color={t.c.accent} /> : <View style={{ width: 20 }} />}
    </Press>
  );
}

type Props = { value: string; onChange: (id: string) => void; onBack: () => void };

export function AppIconView({ value, onChange, onBack }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'App icon', back: 'Appearance', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Group>
          {appIcons.map((icon) => (
            <IconRow key={icon.id} icon={icon} on={icon.id === value} onPick={() => onChange(icon.id)} />
          ))}
        </Group>
        <Hint>The icon on your home screen changes in a few seconds. The notification icon stays the same.</Hint>
      </View>
    </Screen>
  );
}
