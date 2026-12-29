import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Txt } from '../../components/ui/text';

type Props = {
  name: string;
  face?: string | null;
  uri?: string | null;
  isAgent: boolean;
  time: string;
  caption: string;
  /** How many stories this member has, which one is playing and how far in it is. */
  count: number;
  at: number;
  progress: number;
  art: ReactNode;
};

// A story sits on its own dark ground in both light and dark.
const ground = '#17181A';
const honey = '#F2B544';

export function StoryViewer({ name, face, uri, isAgent, time, caption, count, at, progress, art }: Props) {
  return (
    <View style={{ width: 260, height: 462, borderRadius: 22, overflow: 'hidden', backgroundColor: ground }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>{art}</View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 78, backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 10, paddingHorizontal: 12 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: count }, (_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < at ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)' }}>
              {i === at ? <View style={{ width: `${progress}%`, height: 3, borderRadius: 2, backgroundColor: honey }} /> : null}
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <Avatar name={name} face={face} uri={uri} size={32} />
          <Txt variant="subheadline" weight="600" color="#FFFFFF">{name}</Txt>
          {isAgent ? (
            <View style={{ borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 6, paddingHorizontal: 5 }}>
              <Txt variant="caption" color="#FFFFFF">agent</Txt>
            </View>
          ) : null}
          <Txt variant="caption" color="#FFFFFF">{time}</Txt>
        </View>
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16 }}>
        <Txt variant="title" color="#FFFFFF">{caption}</Txt>
      </View>
    </View>
  );
}

export function StoryEnded() {
  return (
    <View style={{ width: 260, borderRadius: 22, backgroundColor: ground, paddingVertical: 36, paddingHorizontal: 20 }}>
      <Txt color="#FFFFFF" align="center">This story has ended.</Txt>
    </View>
  );
}
