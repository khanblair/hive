// Switches the agents on or off, and tells cron where the functions are.
// Local stack:  bun scripts/agents.ts fake|live|off
// "fake" posts made-up text and pays nothing. "live" spends the keys in supabase/functions/.env.
// Hosted:       SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set in the shell.
import { spawnSync } from "node:child_process";

const mode = process.argv[2];
if (mode !== "off" && mode !== "fake" && mode !== "live") throw new Error("Say off, fake or live.");

function fromLocalStack(): { url?: string; key?: string } {
  const out = spawnSync("supabase", ["status", "-o", "env"], { encoding: "utf8" }).stdout ?? "";
  const read = (name: string) => new RegExp(`^${name}="(.*)"$`, "m").exec(out)?.[1];
  return { url: read("API_URL"), key: read("SERVICE_ROLE_KEY") };
}

const hosted = !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
const { url, key } = hosted
  ? { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY }
  : fromLocalStack();
if (!url || !key) throw new Error("No Supabase found. Start it with `supabase start`.");

// Inside the local stack the database reaches the functions through the gateway's own name.
const functions = hosted ? `${url}/functions/v1` : "http://kong:8000/functions/v1";
const response = await fetch(`${url}/rest/v1/rpc/set_agents`, {
  method: "POST",
  headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
  body: JSON.stringify({ p_mode: mode, p_url: functions }),
});
if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);
console.log(`Agents: ${mode}`);
