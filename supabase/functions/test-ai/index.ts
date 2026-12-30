// The owner's look at the Hive's AI: which providers there are, the end of the key, and whether it works.
// The key itself never leaves the server.
import { testKey } from "../_shared/ai-test.ts";
import { admin, asCaller, check, json } from "../_shared/http.ts";
import { findModel, type ProviderId, providers } from "../_shared/providers.ts";

type Settings = { model_mode: "off" | "fake" | "live"; provider: ProviderId; model: string };

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const who = await asCaller(request).rpc("is_owner");
    if (who.error || who.data !== true) return json({ error: "not_allowed" }, 403);
    const action = String((await request.json().catch(() => ({})))?.action ?? "status");
    const settings = check(await admin().from("app_settings").select("model_mode, provider, model").single()) as Settings;
    const key = Deno.env.get(providers[settings.provider].env) ?? "";

    if (action === "test") {
      // While testing with the fake model no provider is called.
      return json(settings.model_mode === "fake" ? { ok: true, ms: 800 } : await testKey(settings.provider, key));
    }
    return json({
      mode: settings.model_mode,
      keyEnds: key ? key.slice(-4) : null,
      readsPictures: !!findModel(settings.provider, settings.model)?.readsPictures,
      providers: Object.values(providers).map(({ id, name, models }) => ({ id, name, models: models.map((m) => m.id) })),
    });
  } catch (error) {
    console.error("test-ai failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
