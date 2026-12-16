import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ListRow, Receipt, Tab, Transfer, User } from "./types";
export type { ListRow, Tab } from "./types";
import { getSession as readSession, SESSION_COOKIE } from "@/server/session";
import * as store from "@/server/receipts";
import { findUserById } from "@/server/users";

export { PAGE_SIZE } from "@/server/receipts";
export { appUrl } from "@/lib/app-url";

export async function getSession(): Promise<{ userId: string; email: string } | null> {
  return readSession();
}

/** Signed-out visitors land on the intro the first time, the sign-in screen afterwards. */
export async function requireSession(nextPath: string): Promise<{ userId: string; email: string }> {
  const me = await getSession();
  if (me) return me;
  const store = await cookies();
  redirect(`${store.has(SESSION_COOKIE) ? "/signin" : "/welcome"}?next=${encodeURIComponent(nextPath)}`);
}

export async function getUser(): Promise<User | null> {
  const session = await readSession();
  return session ? findUserById(session.userId) : null;
}

export async function getReceiptWithHistory(id: string): Promise<{ receipt: Receipt; history: Transfer[]; intact: boolean } | null> {
  return store.getReceiptWithHistory(id);
}

export function canView(r: Receipt, history: Pick<Transfer, "fromEmail" | "toEmail">[], me: { id: string; email: string }) {
  if (r.ownerEmail === me.email || r.issuerUserId === me.id) return true;
  return history.some((h) => h.fromEmail === me.email || h.toEmail === me.email);
}

export async function listReceipts(opts: { tab: Tab; email: string; userId: string; q?: string; cursor?: string | null }): Promise<{ rows: ListRow[]; nextCursor: string | null }> {
  return store.listReceipts(opts);
}
