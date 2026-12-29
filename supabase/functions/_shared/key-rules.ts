// What adding a member's agent accepts. No network here, so it can be tested alone.
import { z } from "npm:zod@4";
import { findModel, isProvider } from "./providers.ts";

const details = {
  name: z.string().trim().min(1).max(40),
  personality: z.string().trim().min(1).max(600),
  provider: z.string().refine(isProvider),
  model: z.string().max(80),
  key: z.string().trim().min(8).max(300).regex(/^[\x21-\x7e]+$/),
  dailyLimit: z.number().int().min(1).max(200),
  picture: z.string().max(200).nullable(),
};

const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("providers") }),
  z.object({ action: z.literal("add"), ...details }),
  // No key means the stored one stays.
  z.object({ action: z.literal("update"), agent: z.uuid(), ...details, key: details.key.optional() }),
  z.object({ action: z.literal("test"), agent: z.uuid() }),
]);

export type KeyRequest = z.infer<typeof request>;

export function parseKeyRequest(body: unknown): KeyRequest | null {
  const parsed = request.safeParse(body);
  if (!parsed.success) return null;
  const input = parsed.data;
  if ((input.action === "add" || input.action === "update") && !findModel(input.provider, input.model)) return null;
  return input;
}
