import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type AppIcon = { id: string; label: string; art: ReactNode };

type Props = { icons: AppIcon[]; value: string; onChange: (id: string) => void };

export function AppIconPicker({ icons, value, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 14, paddingHorizontal: 10, paddingBottom: 8 }}>
      {icons.map((icon) => {
        const on = icon.id === value;
        return (
          <Press
            key={icon.id}
            label={`${icon.label} icon`}
            accessibilityState={{ selected: on }}
            haptic
            onPress={() => onChange(icon.id)}
            style={{ width: 64, alignItems: 'center', gap: 6 }}
          >
            <View style={{ padding: 3, borderRadius: 17, boxShadow: on ? `0 0 0 2.5px ${t.c.accent}` : undefined }}>
              <View style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden', boxShadow: `0 0 0 1px ${t.c.line}` }}>{icon.art}</View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              {on ? <Check size={12} strokeWidth={2.2} color={t.c.accent} /> : null}
              <Txt variant="caption" weight={on ? '600' : '400'} numberOfLines={1}>{icon.label}</Txt>
            </View>
          </Press>
        );
      })}
    </View>
  );
}

export function IconChanging() {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <ActivityIndicator size={18} color={t.c.textMuted} />
      <Txt variant="subheadline" tone="textMuted" style={{ flexShrink: 1 }}>Changing the icon. It can take a few seconds.</Txt>
    </View>
  );
}
