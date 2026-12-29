import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Avatar, type AvatarProps } from './avatar';

export type Face = Pick<AvatarProps, 'name' | 'face' | 'uri'>;

/** Overlapping faces, ringed in the colour behind them. */
export function AvatarStack({ faces, size = 22, ring }: { faces: Face[]; size?: number; ring?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row' }}>
      {faces.map((face, i) => (
        <View key={face.name} style={{ marginLeft: i ? -7 : 0, borderRadius: 99, borderWidth: 2, borderColor: ring ?? t.c.bg }}>
          <Avatar {...face} size={size} />
        </View>
      ))}
    </View>
  );
}
