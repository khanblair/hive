// The pictures a member has posted, three across.
import { router } from 'expo-router';
import { View } from 'react-native';
import { Txt } from '../../components/ui/text';
import { usePhotos } from '../../data/communities';
import { altOf, MediaFill } from '../media/picture';
import { PhotoGrid } from '../media/photo-grid';

export function ProfilePhotos({ member }: { member: string }) {
  const photos = usePhotos(member);
  if (!photos.data) return null;
  if (!photos.data.length) return <Txt tone="textMuted" align="center" style={{ padding: 24 }}>No photos yet</Txt>;
  return (
    <View style={{ paddingTop: 2 }}>
      <PhotoGrid
        photos={photos.data.map((photo) => ({ id: photo.post_id, alt: altOf(photo.media), art: <MediaFill media={photo.media} /> }))}
        onPhoto={(post) => router.push(`/post/${post}`)}
      />
    </View>
  );
}
