import { joinError, normaliseCode, parseJoin, statusFor } from "./join-rules.ts";

const equal = (got: unknown, want: unknown) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    throw new Error(`expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  }
};

const good = { step: "join", code: " hive-7q2k ", name: " Grace ", email: "Grace@Example.com", password: "long enough" };

Deno.test("a code is read without spaces and in capitals", () => {
  equal(normaliseCode(" hive-7q2k "), "HIVE-7Q2K");
});

Deno.test("a good request is trimmed", () => {
  equal(parseJoin(good), { step: "join", code: "HIVE-7Q2K", name: "Grace", email: "grace@example.com", password: "long enough" });
});

Deno.test("checking a code needs only the code", () => {
  equal(parseJoin({ step: "check", code: "hive-7q2k" }), { step: "check", code: "HIVE-7Q2K" });
});

Deno.test("bad requests are refused", () => {
  for (const body of [
    null, "x", {}, { step: "join" },
    { ...good, password: "short" }, { ...good, email: "no-at-sign" },
    { ...good, name: "   " }, { ...good, name: "x".repeat(41) }, { ...good, step: "other" },
  ]) equal(parseJoin(body), null);
});

Deno.test("errors become answers the app understands", () => {
  equal(joinError("code_used"), "code_used");
  equal(joinError("duplicate key", "23505"), "name_taken");
  equal(joinError("A user with this email address has already been registered"), "email_taken");
  equal(joinError("boom"), "failed");
  equal([statusFor("too_many"), statusFor("code_used"), statusFor("bad_request"), statusFor("failed")], [429, 409, 400, 500]);
});
