// Makes the first invite code of a new Hive. Whoever joins with it is the owner.
// Local stack:  bun scripts/owner-code.ts
// Hosted:       SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set in the shell.
import { spawnSync } from "node:child_process";
import { randomInt } from "node:crypto";

function fromLocalStack(): { url?: string; key?: string } {
  const out = spawnSync("supabase", ["status", "-o", "env"], { encoding: "utf8" }).stdout ?? "";
  const read = (name: string) => new RegExp(`^${name}="(.*)"$`, "m").exec(out)?.[1];
  return { url: read("API_URL"), key: read("SERVICE_ROLE_KEY") };
}

const given = { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY };
const { url, key } = given.url && given.key ? given : fromLocalStack();
if (!url || !key) throw new Error("No Supabase found. Start it with `supabase start`.");

async function rest(path: string, init: RequestInit = {}) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key!, authorization: `Bearer ${key}`, "content-type": "application/json", ...init.headers },
  });
  if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);
  return response;
}

const owners = (await (await rest("members?role=eq.owner&select=id")).json()) as unknown[];
if (owners.length) {
  console.error("This Hive already has an owner. The owner makes new codes in the app.");
  process.exit(1);
}

// No 0, O, 1 or I, the same letters the database uses.
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const code = `HIVE-${Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;
await rest("invites", { method: "POST", body: JSON.stringify({ code, for_owner: true }) });
console.log(code);
