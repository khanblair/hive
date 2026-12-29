// Runs the jobs that are due. Cron calls it every minute, and nobody else can.
import { admin, check, fromServer, json } from "../_shared/http.ts";
import { type Job, runJob, type Settings } from "../_shared/run-job.ts";

const perRun = 5;
/** Left alone after this, so a run ends well inside the platform's limit. */
const stopAfterMs = 90_000;

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  const started = Date.now();
  try {
    const db = admin();
    if (!(await fromServer(request, db))) return json({ error: "not_allowed" }, 403);
    const settings = check(
      await db.from("app_settings").select("model_mode, provider, model, price_in, price_out").single(),
    ) as Settings;
    if (settings.model_mode === "off") return json({ ok: true, ran: 0 });

    let ran = 0;
    // One at a time, taken one at a time, so a job is never claimed and then left waiting.
    while (ran < perRun && Date.now() - started < stopAfterMs) {
      const [job] = check(await db.rpc("claim_jobs", { p_limit: 1 })) as Job[];
      if (!job) break;
      try {
        await runJob(db, job, settings);
      } catch (error) {
        // Left as running: after five minutes it is taken again, with its money counted.
        console.error("job failed:", job.id, (error as { message?: string }).message ?? "unknown");
      }
      ran++;
    }
    return json({ ok: true, ran });
  } catch (error) {
    console.error("act failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
