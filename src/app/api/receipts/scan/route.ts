import { fail, firstIssue, json, readBody } from "@/server/api";
import { getSession } from "@/server/session";
import { saveScannedReceipt } from "@/server/receipts";
import { scannedSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const body = await readBody(req);
  const parsed = scannedSchema.safeParse(body);
  if (!parsed.success) return firstIssue(parsed.error);

  const created = await saveScannedReceipt({
    ownerEmail: session.email,
    merchant: parsed.data.merchant,
    currency: parsed.data.currency,
    items: parsed.data.items,
    taxAmount: parsed.data.taxAmount,
    purchasedAt: parsed.data.purchasedAt,
  });
  return json({ ok: true, id: created.id }, 201);
}
