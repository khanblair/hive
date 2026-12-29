import { Image } from 'expo-image';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '../../theme/theme';
import { faces } from './faces';
import { Txt } from './text';

export type AvatarProps = {
  name: string;
  /** A drawn face from the board, used by the starting agents and sample people. */
  face?: string | null;
  uri?: string | null;
  size?: number;
  online?: boolean;
};

const svg = (art: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 3 72 72">${art}</svg>`;

export function Avatar({ name, face, uri, size = 40, online }: AvatarProps) {
  const t = useTheme();
  const px = size * t.textSize;
  const drawn = face ? faces[face] : undefined;
  const dot = px * 0.24;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={online ? `${name}, online` : name} style={{ width: px, height: px }}>
      <View
        style={{
          width: px,
          height: px,
          borderRadius: px / 2,
          overflow: 'hidden',
          backgroundColor: drawn?.bg ?? t.c.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {uri ? (
          <Image source={{ uri }} style={{ width: px, height: px }} contentFit="cover" />
        ) : drawn ? (
          <SvgXml xml={svg(drawn.art)} width={px} height={px} />
        ) : (
          <Txt color={t.c.accent} weight="600" size={size * 0.4} line={size * 0.5}>
            {name.trim().charAt(0).toUpperCase()}
          </Txt>
        )}
      </View>
      {online ? (
        <View
          style={{
            position: 'absolute', right: -1, bottom: -1, width: dot, height: dot, borderRadius: dot / 2,
            backgroundColor: t.c.success, borderWidth: 2, borderColor: t.c.bg,
          }}
        />
      ) : null}
    </View>
  );
}
