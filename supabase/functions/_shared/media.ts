// How a picture reaches a model: its description as words, and the file itself for one that can see.
import { encodeBase64 } from "jsr:@std/encoding@1/base64";
import { type Admin } from "./http.ts";
import { type Message, type TextMessage } from "./model.ts";

/** A picture as it is read with its row. `library` holds the description of a library picture. */
export type Media = { caption: string; path: string | null; library: { alt: string } | null };

export const mediaColumns = "caption, path, library(alt)";

/** The description goes first, so cutting a long text never drops it. */
export function withPicture(body: string, media: Media | null | undefined): string {
  if (!media) return body;
  const shows = media.caption || media.library?.alt || "no description";
  return [`[picture: ${shows}]`, body].filter(Boolean).join(" ");
}

/** The app sends far less than this. Anything bigger is left as words. */
const maxBytes = 2_000_000;

/** The messages with the file added to the last one. Unchanged when it cannot be read. */
export async function attachPicture(db: Admin, messages: TextMessage[], path: string): Promise<Message[]> {
  const file = await db.storage.from("media").download(path);
  if (file.error || file.data.size > maxBytes || !file.data.type.startsWith("image/")) return messages;
  const url = `data:${file.data.type};base64,${encodeBase64(await file.data.arrayBuffer())}`;
  const last = messages.at(-1)!;
  return [
    ...messages.slice(0, -1),
    { role: last.role, content: [{ type: "text", text: last.content }, { type: "image_url", image_url: { url } }] },
  ];
}
