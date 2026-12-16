import { fail } from "@/server/api";
import { getSession } from "@/server/session";
import { getReceiptWithHistory, fingerprint } from "@/server/receipts";
import { canView } from "@/lib/data";
import { normalizeReceiptId } from "@/lib/ids";
import { appUrl } from "@/lib/app-url";
import { renderReceiptPdf } from "@/lib/pdf/receipt-pdf";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const session = await getSession();
  if (!session) return fail("Sign in to download this receipt", undefined, 401);

  const { id: raw } = await params;
  const id = normalizeReceiptId(raw);
  if (!id) return fail("No receipt with this ID", undefined, 404);

  const data = await getReceiptWithHistory(id);
  if (!data || !canView(data.receipt, data.history, { id: session.userId, email: session.email })) return fail("No receipt with this ID", undefined, 404);
  if (fingerprint(data.receipt) !== data.receipt.hash) return fail("This receipt has been altered", undefined, 409);

  const pdf = await renderReceiptPdf(data.receipt, data.history, `${appUrl()}/verify/${data.receipt.id}`);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${data.receipt.id}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
