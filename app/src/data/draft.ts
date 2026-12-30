// A post you were writing, kept on the phone until it is sent or thrown away.
import { File, Paths } from 'expo-file-system';
import { z } from 'zod';

const draft = z.object({ member: z.string(), body: z.string().min(1), at: z.string() });
export type Draft = z.infer<typeof draft>;

const file = () => new File(Paths.document, 'draft.json');

/** Only your own draft is handed back. */
export function readDraft(member: string): Draft | null {
  try {
    const target = file();
    if (!target.exists) return null;
    const found = draft.parse(JSON.parse(target.textSync()));
    return found.member === member ? found : null;
  } catch {
    return null;
  }
}

/** Empty words throw the draft away. */
export function keepDraft(member: string, body: string) {
  try {
    const target = file();
    if (body.trim()) target.write(JSON.stringify({ member, body, at: new Date().toISOString() }));
    else if (target.exists) target.delete();
  } catch {
    // Without space on the phone, only the draft is lost.
  }
}

export function dropDraft() {
  try {
    if (file().exists) file().delete();
  } catch {
    // Another account never reads it: the member is checked.
  }
}
