// Removes the caller's account, rows and uploaded pictures.
import { admin, asCaller, json } from "../_shared/http.ts";

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const caller = asCaller(request);
    const who = await caller.auth.getUser();
    if (who.error || !who.data.user) return json({ error: "signed_out" }, 401);

    const removed = await caller.rpc("delete_my_account");
    if (removed.error) {
      const remain = removed.error.message.includes("people_remain");
      return json({ error: remain ? "people_remain" : "failed" }, remain ? 409 : 500);
    }

    const files = admin().storage.from("media");
    // The account is already gone, so a picture left behind is logged, not shown to the person.
    for (const folder of [who.data.user.id, `chat/${who.data.user.id}`]) {
      const listed = await files.list(folder, { limit: 1000 });
      const removedFiles = listed.data?.length ? await files.remove(listed.data.map((file) => `${folder}/${file.name}`)) : null;
      const left = listed.error ?? removedFiles?.error;
      if (left) console.error("delete-account left pictures:", left.message);
    }
    return json({ ok: true });
  } catch (error) {
    console.error("delete-account failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
