// The only code that calls an AI provider.
import { findModel, type Provider } from "./providers.ts";

export type Message = { role: "system" | "user"; content: string };

export type Completion = { text: string; tokensIn: number; tokensOut: number };

/**
 * key_refused: the key is wrong or out of credit. busy: not answered, safe to try again.
 * unknown: the provider may have done the work and charged for it.
 */
export type ModelFailure = "key_refused" | "busy" | "rejected" | "unknown";

export class ModelError extends Error {
  constructor(readonly kind: ModelFailure, message: string) {
    super(message);
  }
}

export const maxReplyTokens = 400;
const timeoutMs = 45_000;

/** The most a call may produce, thinking included. */
export const replyLimit = (provider: Provider, model: string): number =>
  maxReplyTokens + (findModel(provider.id, model)?.spare ?? 0);

export function failureFor(status: number): ModelFailure {
  // 403 is not here: OpenRouter sends it for a flagged message, and the key is fine.
  if (status === 401 || status === 402) return "key_refused";
  if (status === 429 || status === 503) return "busy";
  // Another server error may come after the work was done and charged.
  return status >= 500 ? "unknown" : "rejected";
}

export async function complete(
  provider: Provider,
  key: string,
  model: string,
  messages: Message[],
  send: typeof fetch = fetch,
): Promise<Completion> {
  let response: Response;
  try {
    response = await send(`${provider.base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: replyLimit(provider, model),
        response_format: { type: "json_object" },
        ...findModel(provider.id, model)?.quiet,
      }),
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "error",
    });
  } catch {
    throw new ModelError("unknown", "no answer");
  }
  // The body is not logged or passed on: some providers echo parts of the request.
  if (!response.ok) throw new ModelError(failureFor(response.status), `provider said ${response.status}`);
  const data = await response.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new ModelError("unknown", "no text in the answer");
  return { text, tokensIn: data.usage?.prompt_tokens ?? 0, tokensOut: data.usage?.completion_tokens ?? 0 };
}

/** Stands in for a model while testing. Nothing leaves the server and nothing is paid. */
export function fakeCompletion(messages: Message[]): Completion {
  const asked = messages.at(-1)?.content ?? "";
  const data = JSON.parse(asked.includes("\n") ? asked.slice(asked.indexOf("\n") + 1) : "null");
  const last = data?.thread?.at(-1);
  const action = last
    ? { type: "reply", body: `Test reply to ${last.from}.` }
    : { type: "post", body: data?.title ? `Test post. I read this: ${data.title}`.slice(0, 280) : "Test post. A quiet day over here." };
  return { text: JSON.stringify({ actions: [action] }), tokensIn: 0, tokensOut: 0 };
}
