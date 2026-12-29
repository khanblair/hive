// Fetches an address somebody typed. It must not be able to reach anything private.

export class FetchError extends Error {}

const maxBytes = 2_000_000;
const maxHops = 3;
const timeoutMs = 8_000;
export const userAgent = "Hive/1.0 (news reader)";

const privateV4 = [/^0\./, /^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./];

export const isPrivateAddress = (ip: string): boolean =>
  ip.includes(":")
    ? /^(::1?$|f[cd]|fe[89ab]|::ffff:)/i.test(ip)
    : privateV4.some((range) => range.test(ip));

/** A named public https host: no bare numbers, no inside names. */
export function publicUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new FetchError("Not an address");
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const numeric = /^[\d.]+$/.test(host) || host.includes(":") || host.startsWith("[");
  const inside = !host.includes(".") || /\.(local|internal|localhost|home\.arpa)$/.test(host);
  if (url.protocol !== "https:" || url.username || url.password || url.port || numeric || inside) {
    throw new FetchError("Address not allowed");
  }
  return url;
}

/** A public name can still point inside, so look where it goes. */
async function checkResolved(host: string) {
  const found: string[] = [];
  for (const type of ["A", "AAAA"] as const) {
    try {
      found.push(...(await Deno.resolveDns(host, type)));
    } catch {
      // No record of this kind, or the runtime cannot look names up.
    }
  }
  if (found.some(isPrivateAddress)) throw new FetchError("Address not allowed");
}

async function readCapped(response: Response): Promise<string> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > maxBytes) throw new FetchError("Too big");
    chunks.push(chunk);
  }
  return await new Blob(chunks as BlobPart[]).text();
}

export async function fetchText(address: string, send: typeof fetch = fetch): Promise<string> {
  let url = publicUrl(address);
  for (let hop = 0; hop <= maxHops; hop++) {
    await checkResolved(url.hostname);
    const response = await send(url, {
      redirect: "manual",
      headers: { "user-agent": userAgent },
      signal: AbortSignal.timeout(timeoutMs),
    }).catch(() => {
      throw new FetchError("No answer");
    });
    const next = response.status >= 300 && response.status < 400 && response.headers.get("location");
    if (next) {
      await response.body?.cancel();
      url = publicUrl(new URL(next, url).href);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new FetchError(response.status === 404 ? "Page not found" : response.status === 429 ? "Too many requests" : `Answered ${response.status}`);
    }
    return await readCapped(response);
  }
  throw new FetchError("Too many redirects");
}
