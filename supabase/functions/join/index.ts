// The only way an account is made. Public sign-up is off.
import { admin, json } from "../_shared/http.ts";
import {
  joinError, type JoinError, maxFailed, maxTries, parseJoin, statusFor, windowMinutes,
} from "../_shared/join-rules.ts";

const refuse = (error: JoinError) => json({ error }, statusFor(error));

type Admin = ReturnType<typeof admin>;

/**
 * Counts this try before looking at the code, so a burst of parallel tries cannot all
 * slip under the limit. It counts as wrong until the code proves good.
 * Returns the row to mark, or null when there have been too many.
 */
async function takeTry(db: Admin, source: string): Promise<number | null> {
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();
  await db.from("join_attempts").delete().lt("at", since);
  const made = await db.from("join_attempts").insert({ source, failed: true }).select("id").single();
  if (made.error) throw made.error;
  const counting = () => db.from("join_attempts").select("*", { count: "exact", head: true }).gte("at", since);
  const [mine, failed] = await Promise.all([counting().eq("source", source), counting().eq("failed", true)]);
  if (mine.error || failed.error) throw mine.error ?? failed.error;
  if ((mine.count ?? 0) <= maxTries && (failed.count ?? 0) <= maxFailed) return made.data.id;
  // A refused try does not count, or hammering would keep everyone out for good.
  await db.from("join_attempts").delete().eq("id", made.data.id);
  return null;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return refuse("bad_request");
  const input = parseJoin(await request.json().catch(() => null));
  if (!input) return refuse("bad_request");

  try {
    const db = admin();
    const source = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const attempt = await takeTry(db, source);
    if (attempt === null) return refuse("too_many");

    const state = await db.rpc("invite_state", { p_code: input.code });
    if (state.error) throw state.error;
    if (state.data !== "ok") return refuse(joinError(`code_${state.data}`));
    const good = await db.from("join_attempts").update({ failed: false }).eq("id", attempt);
    if (good.error) throw good.error;
    if (input.step === "check") return json({ ok: true });

    const made = await db.auth.admin.createUser({ email: input.email, password: input.password, email_confirm: true });
    if (made.error) return refuse(joinError(made.error.message));

    const joined = await db.rpc("join_member", { p_code: input.code, p_user: made.data.user.id, p_name: input.name });
    if (joined.error) {
      // No member was made, so the account must not stay.
      await db.auth.admin.deleteUser(made.data.user.id);
      return refuse(joinError(joined.error.message, joined.error.code));
    }
    return json({ ok: true });
  } catch (error) {
    // The message only: request bodies hold passwords and are never logged.
    console.error("join failed:", (error as { message?: string }).message ?? "unknown");
    return refuse("failed");
  }
});
