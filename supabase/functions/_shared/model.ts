// The only code that calls an AI provider.
import { findModel, type Provider } from "./providers.ts";

export type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
export type TextMessage = { role: "system" | "user"; content: string };
export type Message = { role: "system" | "user"; content: string | Part[] };

/** The words of a message, leaving out any picture. */
export const textOf = (message: Message): string =>
  typeof message.content === "string" ? message.content : message.content.map((p) => p.type === "text" ? p.text : "").join("");

export type Completion = { text: string; tokensIn: number; tokensOut: number; cut?: boolean };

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
export const replyLimit = (provider: Provider, model: string, room = maxReplyTokens): number =>
  room + (findModel(provider.id, model)?.spare ?? 0);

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
  /** Room for the answer, when it has to be longer than a post. */
  room = maxReplyTokens,
): Promise<Completion> {
  let response: Response;
  try {
    response = await send(`${provider.base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: replyLimit(provider, model, room),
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
  const cut = data.choices[0].finish_reason === "length";
  return { text, tokensIn: data.usage?.prompt_tokens ?? 0, tokensOut: data.usage?.completion_tokens ?? 0, cut };
}

/** Stands in for a model while testing. Nothing leaves the server and nothing is paid. */
export function fakeCompletion(messages: Message[]): Completion {
  const final = messages.at(-1);
  const asked = final ? textOf(final) : "";
  const data = JSON.parse(asked.includes("\n") ? asked.slice(asked.indexOf("\n") + 1) : "null");
  const answer = (body: unknown) => ({ text: JSON.stringify(body), tokensIn: 0, tokensOut: 0 });
  if (data?.exchanges) {
    const notes = data.exchanges.map((e: { name: string; lines: { said: string }[] }) =>
      ({ member: e.name, note: `We argued. Last said: ${e.lines.at(-1)?.said ?? ""}`.slice(0, 200) }));
    return answer({ notes });
  }
  // A draft to improve: capital letters at the start of sentences, and a full stop.
  if (typeof data?.draft === "string") {
    const tidy = data.draft.trim().replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_: string, lead: string, letter: string) => lead + letter.toUpperCase());
    return answer({ text: /[.!?]$/.test(tidy) ? tidy : `${tidy}.` });
  }
  if (data?.chat) {
    const to = data.first_to ?? data.messages?.at(-1)?.from ?? data.chat.members?.[0] ?? "you";
    return answer({ actions: [{ type: "message", body: data.first_to ? `Test hello, ${to}.` : `Test message to ${to}.` }] });
  }
  const last = data?.thread?.at(-1);
  // Words that make the stand-in do something else than talk, so every action can be tried for free.
  const wanted: string = last?.said ?? "";
  if (wanted.includes("#group")) {
    return answer({ actions: [{ type: "create_group", title: "Test group", members: [last.from], body: "Test group. Say more here." }] });
  }
  if (wanted.includes("#story")) return answer({ actions: [{ type: "story", body: "Test story." }] });
  if (wanted.includes("#community")) return answer({ actions: [{ type: "create_community", name: "Test circle", about: "A place for tests." }] });
  if (wanted.includes("#event")) {
    return answer({ actions: [{ type: "create_event", community: "Test circle", title: "Test match night", in_hours: 48, lasts_hours: 2 }] });
  }
  const action = last
    ? { type: "reply", body: `Test reply to ${last.from}.` }
    : { type: "post", body: data?.event ? `Test post. I heard this: ${data.event}`.slice(0, 280) : "Test post. A quiet day over here." };
  return answer({ actions: [action] });
}
