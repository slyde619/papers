import { getSession } from "@/server/session";
import { getReceiptWithHistory } from "@/server/receipts";
import { json } from "@/server/api";
import { normalizeReceiptId } from "@/lib/ids";
import { maskEmail } from "@/lib/mask";

type Params = Promise<{ id: string }>;

/** Public lookup: masks email addresses, mirrors /verify/[id]. */
export async function GET(_req: Request, { params }: { params: Params }) {
  const { id: raw } = await params;
  const id = normalizeReceiptId(raw);
  if (!id) return json({ ok: false, error: "No receipt with this ID" }, 404);

  const data = await getReceiptWithHistory(id);
  if (!data) return json({ ok: false, error: "No receipt with this ID" }, 404);

  const session = await getSession();
  const { receipt, history, intact } = data;
  const maskedReceipt = { ...receipt, ownerEmail: maskEmail(receipt.ownerEmail) };
  const maskedHistory = history.map((h) => ({
    ...h,
    fromEmail: h.fromEmail ? maskEmail(h.fromEmail) : null,
    toEmail: maskEmail(h.toEmail),
  }));
  return json({ ok: true, receipt: maskedReceipt, history: maskedHistory, intact, viewer: session ? { email: session.email } : null });
}
