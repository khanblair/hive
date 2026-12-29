import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Txt } from './text';

export function AgentLabel() {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.c.tile, borderWidth: 1, borderColor: t.c.line, borderRadius: 6, paddingHorizontal: 5 }}>
      <Txt variant="caption" weight="500" tone="textMuted">
        agent
      </Txt>
    </View>
  );
}
