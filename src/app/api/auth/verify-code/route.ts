import { emailSchema } from "@/lib/validation";
import { fail, json, readBody } from "@/server/api";
import { consumeCode } from "@/server/auth-codes";
import { createSession } from "@/server/session";
import { findOrCreateUser } from "@/server/users";

export async function POST(req: Request) {
  const body = await readBody(req);
  const email = emailSchema.safeParse(body?.email);
  const code = typeof body?.code === "string" ? body.code.replace(/\D/g, "") : "";
  if (!email.success) return fail("Enter a valid email address", "email", 422);
  if (code.length !== 6) return fail("Enter the 6-digit code from the email", "code", 422);

  const consumed = await consumeCode(email.data, code);
  if (!consumed.ok) return fail(consumed.error, "code", 401);

  const { user, isNew } = await findOrCreateUser(email.data);
  await createSession(user);
  return json({ ok: true, isNew });
}
