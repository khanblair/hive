import { Image } from 'expo-image';
import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

/** A picture still on its way has neither a link nor art. */
export type Photo = { id: string; alt: string; uri?: string; art?: ReactNode };

/** Three across, with a tick on the chosen one. */
export function PhotoGrid({ photos, chosen, onPhoto }: { photos: Photo[]; chosen?: string; onPhoto?: (id: string) => void }) {
  const t = useTheme();
  if (!photos.length) return <Txt variant="subheadline" tone="textMuted">No pictures yet</Txt>;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -1 }}>
      {photos.map((photo) => (
        <Press
          key={photo.id}
          label={photo.alt}
          accessibilityState={{ selected: chosen === photo.id }}
          onPress={() => onPhoto?.(photo.id)}
          style={{ width: '33.333%', aspectRatio: 1, padding: 1 }}
        >
          <View style={{ flex: 1, overflow: 'hidden', backgroundColor: t.c.line }}>
            {photo.uri ? <Image source={{ uri: photo.uri }} style={{ flex: 1 }} contentFit="cover" /> : photo.art}
          </View>
          {chosen === photo.id ? (
            <View style={{ position: 'absolute', right: 7, top: 7, width: 24, height: 24, borderRadius: 12, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Check size={16} strokeWidth={2} color={t.c.onAccent} />
            </View>
          ) : null}
        </Press>
      ))}
    </View>
  );
}
