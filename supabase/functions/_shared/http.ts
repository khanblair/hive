import { createClient } from "npm:@supabase/supabase-js@2";

export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const env = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

/** Full rights. Server only. */
export const admin = () =>
  createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

/** The caller's own rights, from the session they sent. */
export const asCaller = (request: Request) =>
  createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
    auth: { persistSession: false },
    global: { headers: { Authorization: request.headers.get("Authorization") ?? "" } },
  });

export type Admin = ReturnType<typeof admin>;

/** The data of a query, or a thrown error. Only the message is kept. */
export function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/** True for cron and the database, which send the secret kept in the Vault. */
export async function fromServer(request: Request, db: Admin): Promise<boolean> {
  const secret = request.headers.get("x-hive-secret");
  if (!secret) return false;
  return check(await db.rpc("check_function_secret", { p_secret: secret })) === true;
}
