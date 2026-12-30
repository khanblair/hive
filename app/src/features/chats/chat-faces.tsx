// The picture of a chat: one face, or a few overlapped.
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import type { Face } from '../../components/ui/avatar-stack';
import { useTheme } from '../../theme/theme';

/** Faces in a line, each over the one before. */
export function FaceLine({ faces, size, online }: { faces: Face[]; size: number; online?: boolean }) {
  const t = useTheme();
  if (faces.length < 2) return faces[0] ? <Avatar {...faces[0]} size={size} online={online} /> : null;
  return (
    <View style={{ flexDirection: 'row' }}>
      {faces.map((face, i) => (
        <View key={`${face.name}${i}`} style={{ marginLeft: i ? -size * t.textSize * 0.3 : 0, borderRadius: 99, borderWidth: 2, borderColor: t.c.bg }}>
          <Avatar {...face} size={size} />
        </View>
      ))}
    </View>
  );
}

/** A group's picture: two faces, one over the corner of the other, in a square of `size`. */
export function FacePair({ faces, size }: { faces: Face[]; size: number }) {
  const t = useTheme();
  const [first, second] = faces;
  const each = Math.round((size * 34) / 52);
  return (
    <View style={{ width: size * t.textSize, height: size * t.textSize }}>
      <View style={{ position: 'absolute', left: 0, top: 0 }}>
        <Avatar {...first!} size={each} />
      </View>
      <View style={{ position: 'absolute', right: 0, bottom: 0, borderRadius: 99, borderWidth: 2, borderColor: t.c.bg }}>
        <Avatar {...second!} size={each} />
      </View>
    </View>
  );
}
