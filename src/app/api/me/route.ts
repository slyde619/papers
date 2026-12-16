import { z } from "zod";
import { fail, firstIssue, json, readBody } from "@/server/api";
import { getSession } from "@/server/session";
import { findUserById, updateUser } from "@/server/users";

export async function GET() {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const user = await findUserById(session.userId);
  if (!user) return fail("Not signed in", undefined, 401);
  return json({ ok: true, user });
}

const patchSchema = z.object({
  name: z.string().trim().max(80).optional(),
  businessName: z.string().trim().max(120).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const body = await readBody(req);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return firstIssue(parsed.error);

  const user = await updateUser(session.userId, parsed.data);
  if (!user) return fail("Not signed in", undefined, 401);
  return json({ ok: true, user });
}
