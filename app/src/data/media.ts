// Pictures: picking one, making it small enough, sending it, and the links to show it.
import { useQuery } from '@tanstack/react-query';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { uploadPicture } from './actions';
import { need } from './queries';
import { supabase } from './supabase';

/** Signed links for the files on screen. They last an hour. */
export function useFileUrls(paths: (string | null | undefined)[]) {
  const wanted = [...new Set(paths.filter((path): path is string => !!path))].sort();
  return useQuery({
    queryKey: ['files', wanted],
    enabled: !!wanted.length,
    staleTime: 50 * 60 * 1000,
    placeholderData: (previous: Record<string, string> | undefined) => previous,
    queryFn: async () => {
      const signed = need(await supabase.storage.from('media').createSignedUrls(wanted, 60 * 60));
      return Object.fromEntries(signed.flatMap((item) => (item.path && item.signedUrl ? [[item.path, item.signedUrl]] : [])));
    },
  });
}

export type PickedPhoto = { uri: string; width: number; height: number };

/** The longest side sent. Enough for a phone screen, and cheap for a model to see. */
const longest = 1600;

/** A photo from the phone, made small. Null when the picker was closed. */
export async function pickPhoto(): Promise<PickedPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  const chosen = result.canceled ? null : result.assets[0];
  if (!chosen) return null;
  const context = ImageManipulator.manipulate(chosen.uri);
  if (Math.max(chosen.width, chosen.height) > longest) {
    context.resize(chosen.width >= chosen.height ? { width: longest } : { height: longest });
  }
  const saved = await (await context.renderAsync()).saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return { uri: saved.uri, width: saved.width, height: saved.height };
}

/** What a post, message or story carries. */
export type Attach =
  | { library: string; caption?: string }
  | { photo: PickedPhoto; caption?: string };

/**
 * Sends the file when there is one, and says what was sent in the database's words.
 * `folder` is your own id, or `chat/` and your id for a picture only that chat may read.
 */
export async function sendMedia(folder: string, attach: Attach) {
  const caption = attach.caption?.trim() ?? '';
  if ('library' in attach) return { library: attach.library, caption };
  const path = await uploadPicture(folder, attach.photo.uri);
  return { path, caption, width: attach.photo.width, height: attach.photo.height };
}
