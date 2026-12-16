import { fail, json } from "@/server/api";
import { transferReceipt } from "@/server/receipts";
import { getSession } from "@/server/session";
import { emailSchema } from "@/lib/validation";

type Params = Promise<{ id: string }>;

export async function POST(req: Request, { params }: { params: Params }) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Check the form and try again");
  }
  const input = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const to = emailSchema.safeParse(input.email);
  if (!to.success) return fail("Enter a valid email address", "email", 422);
  if (to.data === session.email) return fail("You already own this receipt", "email", 422);

  const note = typeof input.note === "string" ? input.note.slice(0, 200) : undefined;
  const outcome = await transferReceipt({ id, fromEmail: session.email, toEmail: to.data, note });
  if (!outcome.ok) return fail(outcome.error, undefined, outcome.status);
  return json({ ok: true, to: outcome.to });
}
