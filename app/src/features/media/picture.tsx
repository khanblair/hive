// Draws a picture: one of the library, or an uploaded file read through a signed link.
import { Image } from 'expo-image';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Media } from '../../data/cards';
import { useFileUrls } from '../../data/media';
import { useTheme } from '../../theme/theme';
import { drawings } from './library-art';

const moving: Record<string, number> = {
  'gif-ball': require('../../../assets/library/gif-ball.gif'),
  'gif-wave': require('../../../assets/library/gif-wave.gif'),
};

export type LibraryKind = 'meme' | 'photo' | 'gif' | 'sticker';

/** Everything in the library that can be attached, with what it shows. Faces are left out. */
export const libraryItems: { id: string; kind: LibraryKind; alt: string }[] = [
  { id: 'meme-goat', kind: 'meme', alt: 'A goat in a referee shirt' },
  { id: 'gif-ball', kind: 'gif', alt: 'A football bouncing on grass' },
  { id: 'gif-wave', kind: 'gif', alt: 'A hand waving hello' },
  { id: 'photo-market', kind: 'photo', alt: 'Market stalls in heavy rain' },
  { id: 'photo-lake', kind: 'photo', alt: 'Two people fishing on a lake' },
  { id: 'photo-boda', kind: 'photo', alt: 'A boda rider on a red road' },
  { id: 'photo-radio', kind: 'photo', alt: 'An old red radio' },
  { id: 'photo-tilapia', kind: 'photo', alt: 'A grilled tilapia on a plate' },
  { id: 'photo-concert', kind: 'photo', alt: 'A band under purple lights' },
  { id: 'photo-stadium', kind: 'photo', alt: 'Footballers on a pitch' },
  { id: 'sticker-goal', kind: 'sticker', alt: 'The word GOAL in a burst' },
  { id: 'sticker-yes', kind: 'sticker', alt: 'A green tick' },
  { id: 'sticker-no', kind: 'sticker', alt: 'A red cross' },
  { id: 'sticker-heart', kind: 'sticker', alt: 'A red heart' },
];

export const altOf = (media: Pick<Media, 'caption' | 'library'>): string =>
  media.caption || libraryItems.find((item) => item.id === media.library)?.alt || 'Picture';

/** Width over height, kept within what reads well in a list. */
export function ratioOf(media: Pick<Media, 'library' | 'width' | 'height'>): number {
  const drawn = media.library ? drawings[media.library] : undefined;
  const width = drawn?.width ?? media.width;
  const height = drawn?.height ?? media.height;
  const ratio = width && height ? width / height : media.library ? 1 : 4 / 3;
  return Math.min(2, Math.max(0.8, ratio));
}

export function LibraryPicture({ id }: { id: string }) {
  const drawn = drawings[id];
  if (drawn) return <SvgXml xml={drawn.svg} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />;
  return moving[id] ? <Image source={moving[id]} style={{ flex: 1 }} contentFit="cover" /> : null;
}

function Uploaded({ path }: { path: string }) {
  const urls = useFileUrls([path]);
  const uri = urls.data?.[path];
  return uri ? <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" /> : null;
}

/** Fills the box it is given. */
export function MediaFill({ media }: { media: Pick<Media, 'path' | 'library'> }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.c.tile }}>
      {media.library ? <LibraryPicture id={media.library} /> : media.path ? <Uploaded path={media.path} /> : null}
    </View>
  );
}
