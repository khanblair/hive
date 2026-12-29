// Turns a publisher's feed or the search service's answer into news items.
import { XMLParser } from "npm:fast-xml-parser@5";

export type Item = { url: string; title: string; snippet: string; publisher: string; publishedAt: string };

export const maxPerSource = 10;
/** Older than this is not news, and a first fetch would otherwise bring in weeks. */
export const maxAgeMs = 48 * 3_600_000;

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decode = (text: string): string =>
  text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return entities[name.toLowerCase()] ?? whole;
    const code = name[1]?.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });

// Stops at the next "<", so a long run of them cannot make this crawl.
const untag = (text: string): string => text.replace(/<[^<>]*>/g, " ");

/** Plain text: no tags, entities decoded, spaces joined, cut to length. Many feeds encode their HTML twice. */
export function plain(value: unknown, max: number): string {
  const raw = String(value ?? "").slice(0, 20_000);
  // deno-lint-ignore no-control-regex
  const text = untag(decode(untag(decode(untag(raw))))).replace(/[\s\u0000-\u001F]+/g, " ").trim().toWellFormed();
  // A cut must not leave half of a two-part character.
  return text.length > max ? `${text.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/, "")}…` : text;
}

/** The same story with different tracking tags is one story. */
export function cleanUrl(value: unknown): string | null {
  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|at_|fbclid|gclid|cmp$|ito$)/i.test(key)) url.searchParams.delete(key);
    }
    url.hash = "";
    return url.href.length <= 600 ? url.href : null;
  } catch {
    return null;
  }
}

type Node = Record<string, unknown>;

const list = (value: unknown): Node[] => (Array.isArray(value) ? value : value ? [value] : []) as Node[];

/** A tag with attributes is an object whose text is under `#text`. */
const textOf = (value: unknown): unknown =>
  typeof value === "object" && value !== null ? (value as Node)["#text"] : value;

/** RSS has a link element with text; Atom has one with an href. */
const linkOf = (entry: Node): unknown => {
  const links = list(entry.link) as unknown as (string | Node)[];
  const found = links.find((l) => typeof l === "string" || l["@rel"] === undefined || l["@rel"] === "alternate");
  return typeof found === "string" ? found : (found?.["@href"] ?? textOf(found));
};

function toItem(url: unknown, title: unknown, snippet: unknown, publisher: string, date: unknown, now: number): Item | null {
  const clean = cleanUrl(url);
  const name = plain(title, 300);
  const time = date ? new Date(String(date)).getTime() : now;
  if (!clean || !name || !publisher || Number.isNaN(time) || now - time > maxAgeMs) return null;
  return { url: clean, title: name, snippet: plain(snippet, 500), publisher, publishedAt: new Date(Math.min(time, now)).toISOString() };
}

const newest = (items: (Item | null)[]): Item[] =>
  items.filter((item): item is Item => item !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, maxPerSource);

export function parseFeed(xml: string, host: string, now = Date.now()): Item[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", processEntities: false });
  const doc = parser.parse(xml) as Node;
  const channel = ((doc.rss as Node)?.channel ?? doc.feed ?? doc["rdf:RDF"]) as Node | undefined;
  if (!channel) throw new Error("Not a feed");
  const entries = list(channel.item ?? channel.entry ?? (doc["rdf:RDF"] as Node)?.item);
  const publisher = plain(textOf(channel.title) ?? host, 80);
  return newest(entries.map((e) =>
    toItem(linkOf(e), textOf(e.title), textOf(e.description ?? e.summary), publisher, e.pubDate ?? e.published ?? e.updated ?? e["dc:date"], now)
  ));
}

/** GDELT writes times as 20261230T101500Z. */
const gdeltDate = (value: unknown) =>
  String(value ?? "").replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, "$1-$2-$3T$4:$5:$6Z");

export function parseSearch(json: string, now = Date.now()): Item[] {
  // It answers with plain words when it refuses, so a bad body means the search failed.
  const articles = list((JSON.parse(json) as Node).articles);
  return newest(articles.map((a) => toItem(a.url, a.title, "", plain(a.domain, 80), gdeltDate(a.seendate), now)));
}

export const searchUrl = (phrase: string): string => {
  const query = `"${phrase.replace(/"/g, "")}" sourcelang:english`;
  const params = new URLSearchParams({ query, mode: "artlist", format: "json", maxrecords: "10", sort: "datedesc" });
  return `https://api.gdeltproject.org/api/v2/doc/doc?${params}`;
};
