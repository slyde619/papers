import type { ListRow, Receipt, Tab, Transfer, User } from "./types";
export type { ListRow, Tab } from "./types";
import { RECEIPTS, VIEWER } from "./mock/fixtures";

export const PAGE_SIZE = 30;

export async function getSession(): Promise<{ userId: string; email: string } | null> {
  return { userId: VIEWER.id, email: VIEWER.email };
}

export async function getUser(): Promise<User | null> {
  return VIEWER;
}

export async function getReceiptWithHistory(id: string): Promise<{ receipt: Receipt; history: Transfer[]; intact: boolean } | null> {
  const hit = RECEIPTS.find((r) => r.receipt.id === id);
  return hit ? { ...hit, intact: true } : null;
}

export function canView(r: Receipt, history: Pick<Transfer, "fromEmail" | "toEmail">[], me: { id: string; email: string }) {
  if (r.ownerEmail === me.email || r.issuerUserId === me.id) return true;
  return history.some((h) => h.fromEmail === me.email || h.toEmail === me.email);
}

export async function listReceipts(opts: { tab: Tab; email: string; userId: string; q?: string; cursor?: string | null }): Promise<{ rows: ListRow[]; nextCursor: string | null }> {
  const q = opts.q?.trim().toLowerCase();
  const rows = RECEIPTS.filter(({ receipt: r, history }) => {
    if (opts.tab === "owned" && r.ownerEmail !== opts.email) return false;
    if (opts.tab === "issued" && r.issuerUserId !== opts.userId) return false;
    if (opts.tab === "past" && (r.ownerEmail === opts.email || !history.some((h) => h.fromEmail === opts.email))) return false;
    if (q && ![r.id, r.issuerName, r.ownerEmail, ...r.items.map((i) => i.name)].some((s) => s.toLowerCase().includes(q))) return false;
    return true;
  })
    .map(({ receipt: r }) => ({
      id: r.id,
      issuerName: r.issuerName,
      ownerEmail: r.ownerEmail,
      source: r.source,
      currency: r.currency,
      total: r.total,
      purchasedAt: r.purchasedAt.getTime(),
      createdAt: r.createdAt.getTime(),
      itemCount: r.items.length,
      firstItem: r.items[0]?.name ?? null,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
  return { rows, nextCursor: null };
}

export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
