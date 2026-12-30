// The Hive owner removes a person: their posts stay, their account is deleted.
import { admin, asCaller, json } from "../_shared/http.ts";

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const member = String((await request.json().catch(() => ({})))?.member ?? "");
    if (!member) return json({ error: "bad_request" }, 400);
    // The database checks that the caller is the owner.
    const removed = await asCaller(request).rpc("remove_person", { p_member: member });
    if (removed.error) return json({ error: "not_allowed" }, 403);

    // The account goes after the database cut it off, so their posts are not deleted with it.
    const auth = admin().auth.admin;
    let gone = await auth.deleteUser(removed.data as string);
    if (gone.error) gone = await auth.deleteUser(removed.data as string);
    // Already shut out either way. A left account only keeps its email from joining again.
    if (gone.error) console.error("remove-person left an account:", gone.error.message);
    return json({ ok: true });
  } catch (error) {
    console.error("remove-person failed:", (error as { message?: string }).message ?? "unknown");
    return json({ error: "failed" }, 500);
  }
});
