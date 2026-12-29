// Fetches the sources, keeps what is new and queues a few post jobs.
// Cron calls it for every topic; the Hive owner can call it for one.
import { type Admin, admin, asCaller, check, fromServer, json } from "../_shared/http.ts";
import { fetchText, publicUrl } from "../_shared/news/safe-fetch.ts";
import { type Item, parseFeed, parseSearch, searchUrl } from "../_shared/news/parse.ts";

type Source = { id: string; topic_id: string; kind: "rss" | "search"; value: string; failing_since: string | null };

/** The search service asks for this long between calls. */
const searchGapMs = 5_500;

async function read(source: Source): Promise<Item[]> {
  if (source.kind === "search") return parseSearch(await fetchText(searchUrl(source.value)));
  return parseFeed(await fetchText(source.value), publicUrl(source.value).hostname);
}

/** Stores what is new. A story already held is left as it is, so running twice adds nothing. */
async function store(db: Admin, source: Source, items: Item[]): Promise<number> {
  if (!items.length) return 0;
  const rows = items.map((item) => ({
    topic_id: source.topic_id,
    source_id: source.id,
    url: item.url,
    title: item.title,
    snippet: item.snippet,
    publisher: item.publisher,
    published_at: item.publishedAt,
  }));
  const added = await db.from("news_items").upsert(rows, { onConflict: "url", ignoreDuplicates: true }).select("id");
  const count = check(added)?.length ?? 0;
  // A story left over from a removed topic joins this one, or it could never be picked again.
  check(
    await db.from("news_items").update({ topic_id: source.topic_id, source_id: source.id })
      .is("topic_id", null).in("url", items.map((item) => item.url)),
  );
  return count;
}

async function fetchSource(db: Admin, source: Source): Promise<number> {
  const now = new Date().toISOString();
  try {
    const added = await store(db, source, await read(source));
    check(await db.from("sources").update({ last_ok_at: now, failing_since: null, error: null }).eq("id", source.id));
    return added;
  } catch (error) {
    const reason = (error as { message?: string }).message ?? "Failed";
    check(await db.from("sources").update({ failing_since: source.failing_since ?? now, error: reason.slice(0, 80) }).eq("id", source.id));
    return 0;
  }
}

/** Feeds together, searches one at a time. */
async function fetchAll(db: Admin, sources: Source[]): Promise<number> {
  const counts = await Promise.all(sources.filter((s) => s.kind === "rss").map((s) => fetchSource(db, s)));
  for (const [i, source] of sources.filter((s) => s.kind === "search").entries()) {
    if (i) await new Promise((done) => setTimeout(done, searchGapMs));
    counts.push(await fetchSource(db, source));
  }
  return counts.reduce((sum, n) => sum + n, 0);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const db = admin();
    const server = await fromServer(request, db);
    if (!server && check(await asCaller(request).rpc("is_owner")) !== true) return json({ error: "not_allowed" }, 403);
    const topic = String((await request.json().catch(() => null))?.topic ?? "") || null;

    let query = db.from("sources").select("id, topic_id, kind, value, failing_since");
    if (topic) query = query.eq("topic_id", topic);
    const added = await fetchAll(db, check(await query) as Source[]);

    const settings = check(await db.from("app_settings").select("activity").single()) as { activity: string };
    const items = topic || settings.activity !== "busy" ? 1 : 2;
    const queued = check(await db.rpc("queue_news", { p_items: items, p_topic: topic }));
    if (!topic) check(await db.rpc("queue_daily_job"));
    return json({ ok: true, added, queued });
  } catch (error) {
    console.error("ingest failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
