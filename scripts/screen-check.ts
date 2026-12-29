// Compares app screens with the design board. Pictures and data stay in design/ (not in git).
//
//   bun scripts/screen-check.ts unpack              read the board file into design/refs/src
//   bun scripts/screen-check.ts refs 1.1 I.0 ...    board pictures and text boxes
//   bun scripts/screen-check.ts shot 1-1 ...        emulator pictures and text boxes
//   bun scripts/screen-check.ts diff 1-1 ...        compare text boxes, in dp
//   bun scripts/screen-check.ts page                one page with every pair side by side
import { $ } from "bun";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

const ROOT = resolve(import.meta.dir, "..");
const SRC = join(ROOT, "design/refs/src");
const REFS = join(ROOT, "design/refs/frames");
const SHOTS = join(ROOT, "design/shots");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ADB = `${process.env.ANDROID_HOME ?? `${process.env.HOME}/Library/Android/sdk`}/platform-tools/adb`;

type Frame = { slug: string; num: string; title: string; w: number; h: number };
type Box = { text: string; x: number; y: number; w: number; h: number };

const readIndex = (): Frame[] => JSON.parse(readFileSync(join(SRC, "index.json"), "utf8"));

function block(page: string, kind: string): any {
  const start = new RegExp(`<script[^>]*type="__bundler/${kind}"[^>]*>`).exec(page);
  if (!start) return null;
  const from = start.index + start[0].length;
  return JSON.parse(page.slice(from, page.indexOf("</script>", from)));
}

function bytes(entry: { data: string; compressed?: boolean }): Buffer {
  const raw = Buffer.from(entry.data, "base64");
  return entry.compressed ? gunzipSync(raw) : raw;
}

function unpack() {
  const board = readFileSync(join(ROOT, "design/Hive design board.html"), "utf8");
  const manifest = block(board, "manifest");
  const layout: string = block(board, "template");
  for (const dir of ["frames-html", "templates", "js"]) mkdirSync(join(SRC, dir), { recursive: true });
  const index: Frame[] = [];
  const pattern = /<h2>(.*?)<\/h2><iframe src="about:blank#([0-9a-f-]+)"[^>]*width="(\d+)" height="(\d+)"/g;
  for (const [, title, id, w, h] of layout.matchAll(pattern)) {
    const num = title.split(" ")[0];
    const base = num.replace(".", "-");
    let slug = base;
    for (let n = 2; index.some((f) => f.slug === slug); n++) slug = `${base}-${n}`;
    const page = bytes(manifest[id]).toString("utf8");
    writeFileSync(join(SRC, "frames-html", `${slug}.html`), page);
    writeFileSync(join(SRC, "templates", `${slug}.html`), block(page, "template") ?? "");
    for (const entry of Object.values(block(page, "manifest") ?? {}) as any[]) {
      if (!entry.mime.includes("javascript")) continue;
      const code = bytes(entry);
      const hash = createHash("sha1").update(code).digest("hex").slice(0, 10);
      writeFileSync(join(SRC, "js", `${hash}.js`), code);
    }
    index.push({ slug, num, title, w: Number(w), h: Number(h) });
  }
  writeFileSync(join(SRC, "index.json"), JSON.stringify(index, null, 1));
  console.log(`unpacked ${index.length} frames`);
}

async function startChrome() {
  const profile = join(SRC, ".chrome-profile");
  const proc = Bun.spawn(
    [CHROME, "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
      "--host-resolver-rules=MAP * ~NOTFOUND", "--hide-scrollbars", "--disable-gpu"],
    { stderr: "pipe", stdout: "ignore" },
  );
  const decoder = new TextDecoder();
  let seen = "";
  for await (const chunk of proc.stderr) {
    seen += decoder.decode(chunk);
    const url = /DevTools listening on (ws:\/\/\S+)/.exec(seen)?.[1];
    if (url) return { proc, url };
  }
  throw new Error("Chrome did not start");
}

async function connect(url: string) {
  const ws = new WebSocket(url);
  await new Promise((ok, fail) => {
    ws.onopen = ok;
    ws.onerror = fail;
  });
  let id = 0;
  const waiting = new Map<number, (value: any) => void>();
  ws.onmessage = (event) => {
    const message = JSON.parse(String(event.data));
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  };
  const send = (method: string, params: object = {}, sessionId?: string) =>
    new Promise<any>((ok, fail) => {
      const call = ++id;
      waiting.set(call, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
      ws.send(JSON.stringify({ id: call, method, params, sessionId }));
    });
  return { send, close: () => ws.close() };
}

// Runs inside the board page. Returns every visible piece of text with its box, in dp.
const COLLECT = `(() => {
  const phone = document.querySelector('[style*="height: 780px"], [style*="height:780px"]') || document.body;
  const origin = phone.getBoundingClientRect();
  const boxes = [];
  const walker = document.createTreeWalker(phone, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.replace(/\\s+/g, ' ').trim();
    if (!text || node.parentElement.closest('svg, style, script')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (!r.width || r.bottom < origin.top || r.top > origin.bottom) continue;
    boxes.push({ text, x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
  }
  return boxes;
})()`;

async function refs(wanted: string[]) {
  mkdirSync(REFS, { recursive: true });
  const frames = readIndex().filter((f) => wanted.includes(f.num) || wanted.includes(f.slug));
  const { proc, url } = await startChrome();
  const cdp = await connect(url);
  for (const frame of frames) {
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const size = { width: frame.w, height: frame.h, deviceScaleFactor: 3, mobile: false };
    await cdp.send("Emulation.setDeviceMetricsOverride", size, sessionId);
    const file = `file://${join(SRC, "frames-html", `${frame.slug}.html`)}`;
    await cdp.send("Page.navigate", { url: file }, sessionId);
    await Bun.sleep(1800);
    const found = await cdp.send("Runtime.evaluate", { expression: COLLECT, returnByValue: true }, sessionId);
    const phone = frame.w === 360 && frame.h === 828;
    const clip = { x: 0, y: 0, width: frame.w, height: phone ? 780 : frame.h, scale: 1 };
    const shot = await cdp.send("Page.captureScreenshot", { clip, captureBeyondViewport: true }, sessionId);
    writeFileSync(join(REFS, `${frame.slug}.png`), Buffer.from(shot.data, "base64"));
    writeFileSync(join(REFS, `${frame.slug}.json`), JSON.stringify(found.result.value, null, 1));
    await cdp.send("Target.closeTarget", { targetId });
    console.log(`${frame.slug}: ${found.result.value.length} texts`);
  }
  cdp.close();
  proc.kill();
}

const unescapeXml = (s: string) =>
  s.replace(/&#10;/g, " ").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

async function appBoxes(): Promise<Box[]> {
  await $`${ADB} shell uiautomator dump /sdcard/hive-ui.xml`.quiet();
  const xml = await $`${ADB} exec-out cat /sdcard/hive-ui.xml`.text();
  const boxes: Box[] = [];
  for (const [node] of xml.matchAll(/<node [^>]*>/g)) {
    // Android quotes the value with ' when the text itself holds a ".
    const found = /\stext=(?:"([^"]*)"|'([^']*)')/.exec(node);
    const text = found?.[1] ?? found?.[2];
    const b = /\sbounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(node);
    if (!text || !b) continue;
    const [x1, y1, x2, y2] = b.slice(1).map((n) => Number(n) / 3);
    boxes.push({ text: unescapeXml(text), x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
  }
  return boxes;
}

async function shot(slugs: string[]) {
  mkdirSync(SHOTS, { recursive: true });
  for (const slug of slugs) {
    // A single screen: open its preview route, wait, then read it.
    await $`${ADB} shell am start -W -a android.intent.action.VIEW -d ${`hive://preview/${slug}`} com.khanblair.hive`.quiet();
    await Bun.sleep(Number(process.env.SHOT_WAIT ?? 2500));
    const png = await $`${ADB} exec-out screencap -p`.arrayBuffer();
    writeFileSync(join(SHOTS, `${slug}.png`), Buffer.from(png));
    writeFileSync(join(SHOTS, `${slug}.json`), JSON.stringify(await appBoxes(), null, 1));
    console.log(`${slug}: captured`);
  }
}

// Text is matched by content. Left edge and vertical middle must be within 2 dp.
function diff(slugs: string[]) {
  let failed = 0;
  for (const slug of slugs) {
    const want: Box[] = JSON.parse(readFileSync(join(REFS, `${slug}.json`), "utf8"));
    const got: Box[] = JSON.parse(readFileSync(join(SHOTS, `${slug}.json`), "utf8"));
    const used = new Set<number>();
    const lines: string[] = [];
    for (const w of want) {
      if (w.y < 24) continue; // status bar is drawn by Android
      const mid = w.y + w.h / 2;
      let best = -1;
      let score = Infinity;
      got.forEach((g, i) => {
        if (used.has(i) || !g.text.includes(w.text)) return;
        const s = Math.abs(g.x - w.x) + Math.abs(g.y + g.h / 2 - mid);
        if (s < score) [best, score] = [i, s];
      });
      if (best < 0) {
        lines.push(`  missing: "${w.text}" at x ${w.x.toFixed(0)} y ${mid.toFixed(0)}`);
        continue;
      }
      const g = got[best];
      if (g.text === w.text) used.add(best);
      const dx = g.x - w.x;
      const dy = g.y + g.h / 2 - mid;
      const dw = g.w - w.w;
      const whole = g.text === w.text;
      if (whole && (Math.abs(dy) > 2 || (Math.abs(dx) > 2 && Math.abs(dx + dw / 2) > 2))) {
        lines.push(`  moved: "${w.text.slice(0, 40)}" dx ${dx.toFixed(1)} dy ${dy.toFixed(1)} dw ${dw.toFixed(1)}`);
      }
    }
    failed += lines.length;
    console.log(`${slug}: ${lines.length ? `${lines.length} differences` : "text matches"}`);
    if (lines.length) console.log(lines.join("\n"));
  }
  process.exitCode = failed ? 1 : 0;
}

function page() {
  const index = readIndex();
  const taken = readdirSync(SHOTS).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4));
  const rows = index.filter((f) => taken.includes(f.slug)).map((f) =>
    `<h2>${f.title}</h2><div class="pair"><figure><img src="../refs/frames/${f.slug}.png"><figcaption>Design</figcaption></figure>` +
    `<figure><img src="${f.slug}.png"><figcaption>App on emulator</figcaption></figure></div>`);
  const html = `<!doctype html><meta charset="utf-8"><title>Hive screen check</title>
<style>body{font:14px system-ui;margin:24px;background:#f5f4ef;color:#1f1e1d}.pair{display:flex;gap:16px;flex-wrap:wrap}
figure{margin:0}img{width:360px;height:780px;object-fit:cover;border:1px solid #d2d2cc}h2{font-size:15px;margin:28px 0 8px}</style>
<h1>Hive screen check, ${rows.length} frames</h1>${rows.join("\n")}`;
  writeFileSync(join(SHOTS, "index.html"), html);
  console.log(`design/shots/index.html with ${rows.length} pairs`);
}

const [command, ...args] = process.argv.slice(2);
if (command === "unpack") unpack();
else if (command === "refs") {
  if (!existsSync(join(SRC, "index.json"))) unpack();
  await refs(args);
} else if (command === "shot") await shot(args);
else if (command === "diff") diff(args);
else if (command === "page") page();
else console.log("usage: bun scripts/screen-check.ts unpack|refs|shot|diff|page [frames]");
