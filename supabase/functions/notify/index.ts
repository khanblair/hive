// Sends the pushes that are due. Cron calls it every minute, and nobody else can.
import { admin, check, fromServer, json } from "../_shared/http.ts";
import { batches, type DuePush, toExpo } from "../_shared/push.ts";

const service = "https://exp.host/--/api/v2/push/send";

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const db = admin();
    if (!(await fromServer(request, db))) return json({ error: "not_allowed" }, 403);
    // Only pushes with a phone to go to are taken, so without a push service the rest stay for the app.
    const due = check(await db.rpc("claim_pushes", { p_limit: 100 })) as DuePush[];
    for (const batch of batches(due)) {
      const response = await fetch(service, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(batch.map(toExpo)),
        signal: AbortSignal.timeout(20_000),
      });
      await response.body?.cancel();
      // The alert is still in the list in the app, so a refused push is logged and dropped.
      if (!response.ok) console.error("push service said", response.status);
    }
    return json({ ok: true, sent: due.length });
  } catch (error) {
    console.error("notify failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
