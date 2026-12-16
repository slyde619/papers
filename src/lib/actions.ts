import type { ListRow, Result, Tab } from "./types";

export type { Result };

async function call<T>(url: string, init?: RequestInit): Promise<Result<T>> {
  // Network failures throw so screens can show their offline copy.
  const res = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as Result<T> | null;
  if (!data || typeof data.ok !== "boolean") {
    return { ok: false, error: "Something went wrong. Try again." };
  }
  return data;
}

export async function requestCode(rawEmail: string): Promise<Result<{ email: string; devCode?: string }>> {
  return call("/api/auth/request-code", { method: "POST", body: JSON.stringify({ email: rawEmail }) });
}

export async function verifyCode(rawEmail: string, rawCode: string): Promise<Result<{ isNew: boolean }>> {
  const code = rawCode.replace(/\D/g, "");
  if (code.length !== 6) return { ok: false, error: "Enter the 6-digit code from the email", field: "code" };
  return call("/api/auth/verify-code", { method: "POST", body: JSON.stringify({ email: rawEmail, code }) });
}

export async function signOut() {
  await fetch("/api/auth/sign-out", { method: "POST" });
}

export async function updateProfile(input: { name?: string; businessName?: string }): Promise<Result> {
  return call("/api/me", { method: "PATCH", body: JSON.stringify(input) });
}

export async function issueReceipt(input: unknown): Promise<Result<{ id: string }>> {
  return call("/api/receipts", { method: "POST", body: JSON.stringify(input) });
}

export async function saveScannedReceipt(input: unknown): Promise<Result<{ id: string }>> {
  return call("/api/receipts/scan", { method: "POST", body: JSON.stringify(input) });
}

export async function transferReceipt(id: string, rawEmail: string, rawNote?: string): Promise<Result<{ to: string }>> {
  return call(`/api/receipts/${encodeURIComponent(id)}/transfer`, {
    method: "POST",
    body: JSON.stringify({ email: rawEmail, note: rawNote || undefined }),
  });
}

export async function loadMoreReceipts(tab: Tab, q: string, cursor: string): Promise<Result<{ rows: ListRow[]; nextCursor: string | null }>> {
  const sp = new URLSearchParams({ tab });
  if (q.trim()) sp.set("q", q.trim());
  if (cursor) sp.set("cursor", cursor);
  return call(`/api/receipts?${sp}`);
}
