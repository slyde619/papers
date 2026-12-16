import { fail, firstIssue, json, readBody } from "@/server/api";
import { getSession } from "@/server/session";
import { listReceipts, issueReceipt } from "@/server/receipts";
import { findUserById } from "@/server/users";
import { issueSchema } from "@/lib/validation";
import type { Tab } from "@/lib/types";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const url = new URL(req.url);
  const tabParam = url.searchParams.get("tab");
  const tab: Tab = tabParam === "issued" || tabParam === "past" ? tabParam : "owned";
  const q = url.searchParams.get("q")?.slice(0, 100) ?? "";
  const cursor = url.searchParams.get("cursor");
  const page = await listReceipts({ tab, email: session.email, userId: session.userId, q, cursor });
  return json({ ok: true, ...page });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail("Not signed in", undefined, 401);
  const body = await readBody(req);
  const parsed = issueSchema.safeParse(body);
  if (!parsed.success) return firstIssue(parsed.error);
  if (parsed.data.customerEmail === session.email) {
    return fail("You can't issue a receipt to yourself", "customerEmail", 422);
  }
  const user = await findUserById(session.userId);
  if (!user?.businessName) return fail("Set up your business name first", undefined, 409);

  const created = await issueReceipt({
    issuerUserId: user.id,
    issuerName: user.businessName,
    customerEmail: parsed.data.customerEmail,
    currency: parsed.data.currency,
    items: parsed.data.items,
    taxRate: parsed.data.taxRate,
    purchasedAt: parsed.data.purchasedAt,
    note: parsed.data.note,
  });
  return json({ ok: true, id: created.id }, 201);
}
