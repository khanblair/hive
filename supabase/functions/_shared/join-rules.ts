// What joining accepts and what it answers. No network here, so it can be tested alone.

export type JoinError =
  | "code_unknown" | "code_used" | "code_ended"
  | "name_taken" | "email_taken" | "bad_request" | "too_many" | "failed";

export type JoinRequest =
  | { step: "check"; code: string }
  | { step: "join"; code: string; name: string; email: string; password: string };

export const minPassword = 8;
/** Tries allowed from one address in the window below, so codes cannot be guessed. */
export const maxTries = 20;
/** Wrong codes allowed from everyone together, since an address can be faked. */
export const maxFailed = 30;
export const windowMinutes = 15;

const text = (value: unknown, max: number): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
};

export const normaliseCode = (code: string): string => code.replace(/\s+/g, "").toUpperCase();

export function parseJoin(body: unknown): JoinRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const input = body as Record<string, unknown>;
  const code = text(input.code, 20);
  if (!code) return null;
  if (input.step === "check") return { step: "check", code: normaliseCode(code) };
  if (input.step !== "join") return null;
  const name = text(input.name, 40);
  const email = text(input.email, 254);
  const password = typeof input.password === "string" ? input.password : "";
  if (!name || !email || !email.includes("@")) return null;
  if (password.length < minPassword || password.length > 72) return null;
  return { step: "join", code: normaliseCode(code), name, email: email.toLowerCase(), password };
}

/** Turns an invite state or a database error into the answer the app understands. */
export function joinError(message: string, dbCode?: string): JoinError {
  const state = /code_(unknown|used|ended)/.exec(message)?.[0];
  if (state) return state as JoinError;
  if (dbCode === "23505") return "name_taken";
  if (/already (been )?registered|already exists/i.test(message)) return "email_taken";
  return "failed";
}

export const statusFor = (error: JoinError): number =>
  error === "too_many" ? 429 : error === "failed" ? 500 : error === "bad_request" ? 400 : 409;
