// Whether the Hive's AI key works, asked with a call that costs nothing.
import { type ProviderId, providers } from "./providers.ts";

export type AiResult =
  | { ok: true; ms: number }
  | { ok: false; error: "key_missing" | "key_refused" | "no_credit" | "no_network" | "provider_down" };

/** What the answer's status says. Each reads differently to the owner. */
export function resultOf(status: number, ms: number): AiResult {
  if (status === 401 || status === 403) return { ok: false, error: "key_refused" };
  if (status === 402) return { ok: false, error: "no_credit" };
  return status >= 200 && status < 300 ? { ok: true, ms } : { ok: false, error: "provider_down" };
}

export async function testKey(provider: ProviderId, key: string, send: typeof fetch = fetch): Promise<AiResult> {
  if (!key) return { ok: false, error: "key_missing" };
  const { base, checkPath } = providers[provider];
  const started = Date.now();
  try {
    const response = await send(`${base}${checkPath}`, {
      headers: { authorization: `Bearer ${key}` },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel();
    return resultOf(response.status, Date.now() - started);
  } catch {
    return { ok: false, error: "no_network" };
  }
}
