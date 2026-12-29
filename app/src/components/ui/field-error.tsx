import { CircleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Txt } from './text';

/** What went wrong, under the thing it went wrong with. */
export function FieldError({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 5, paddingHorizontal: 4 }}>
      <CircleAlert size={16} strokeWidth={1.75} color={t.c.danger} />
      <Txt variant="footnote" tone="danger" style={{ flexShrink: 1 }}>
        {children}
      </Txt>
    </View>
  );
}
