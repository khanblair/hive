// Your own things in one file, handed to the phone's share sheet. Not encrypted.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { z } from 'zod';
import { need } from './queries';
import { supabase } from './supabase';

const made = z.looseObject({
  posts: z.array(z.looseObject({ picture: z.string().nullable() })),
  saved: z.array(z.unknown()),
  chats: z.array(z.looseObject({ messages: z.array(z.looseObject({ picture: z.string().nullable() })) })),
});
export type Export = z.infer<typeof made>;

export async function readExport(): Promise<Export> {
  return made.parse(need(await supabase.rpc('export_data')));
}

export const exportCounts = (data: Export) => ({
  posts: data.posts.length,
  chats: data.chats.length,
  pictures: data.posts.filter((post) => post.picture).length,
});

async function asText(path: string): Promise<string | null> {
  const file = await supabase.storage.from('media').download(path);
  if (file.error) return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file.data);
  });
}

/** Pictures go inside the file, so it stands on its own. */
export async function shareExport(data: Export) {
  const paths = [
    ...data.posts.map((post) => post.picture),
    ...data.chats.flatMap((chat) => chat.messages.map((message) => message.picture)),
  ].filter((path): path is string => !!path);
  const pictures: Record<string, string> = {};
  for (const path of new Set(paths)) {
    const content = await asText(path);
    if (content) pictures[path] = content;
  }
  const target = new File(Paths.cache, `hive-export-${new Date().toISOString().slice(0, 10)}.json`);
  target.write(JSON.stringify({ ...data, pictures }, null, 2));
  await Sharing.shareAsync(target.uri, { mimeType: 'application/json', dialogTitle: 'Your Hive data' });
}
