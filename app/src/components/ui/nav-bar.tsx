import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/theme';
import { Glass } from './glass';
import { Press } from './press';
import { Txt } from './text';

export type NavProps = { title?: string; back?: string; onBack?: () => void; left?: ReactNode; right?: ReactNode };

export function NavBar({ title, back, onBack, left, right }: NavProps) {
  const t = useTheme();
  const { top } = useSafeAreaInsets();
  // At large text the words would run into the title, so the arrow stands alone and the title gets the room.
  const words = back && back.length * t.textSize <= 10 ? back : null;
  const side = words || left || right ? 96 : 52;
  return (
    <Glass opacity={0.8} line="bottom" style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: top }}>
      <View style={{ height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
        <View style={{ minWidth: 48, flexDirection: 'row' }}>
          {left}
          {back !== undefined ? (
            <Press
              label={back ? `Back to ${back}` : 'Back'}
              onPress={onBack}
              style={{ height: 48, minWidth: 48, paddingLeft: 4, paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: 2 }}
            >
              <ChevronLeft size={24 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />
              {words ? <Txt tone="accent">{words}</Txt> : null}
            </Press>
          ) : null}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: side, right: side }}>
          <Txt variant="headline" align="center" numberOfLines={1} accessibilityRole="header">
            {title}
          </Txt>
        </View>
        <View style={{ minWidth: 48, flexDirection: 'row', justifyContent: 'flex-end' }}>{right}</View>
      </View>
    </Glass>
  );
}
