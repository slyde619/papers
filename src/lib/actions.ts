import { z } from "zod";
import type { ListRow, Result, Tab } from "./types";
import { VIEWER } from "./mock/fixtures";
import { emailSchema, issueSchema, scannedSchema } from "./validation";

export type { Result };

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

function firstIssue(err: z.ZodError) {
  const issue = err.issues[0];
  return { ok: false as const, error: issue?.message ?? "Check the form and try again", field: issue?.path.join(".") };
}

export async function requestCode(rawEmail: string): Promise<Result<{ email: string; devCode?: string }>> {
  const parsed = emailSchema.safeParse(rawEmail);
  if (!parsed.success) return firstIssue(parsed.error);
  await wait();
  return { ok: true, email: parsed.data, devCode: "123456" };
}

export async function verifyCode(rawEmail: string, rawCode: string): Promise<Result<{ isNew: boolean }>> {
  const email = emailSchema.safeParse(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  if (!email.success || code.length !== 6) return { ok: false, error: "Enter the 6-digit code from the email", field: "code" };
  await wait();
  return { ok: true, isNew: false };
}

export async function signOut() {
  await wait(300);
}

const profileSchema = z.object({
  name: z.string().trim().max(80).optional(),
  businessName: z.string().trim().max(120).optional(),
});

export async function updateProfile(input: { name?: string; businessName?: string }): Promise<Result> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  await wait();
  return { ok: true };
}

export async function issueReceipt(input: unknown): Promise<Result<{ id: string }>> {
  const parsed = issueSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  if (parsed.data.customerEmail === VIEWER.email) return { ok: false, error: "You can't issue a receipt to yourself", field: "customerEmail" };
  await wait();
  return { ok: true, id: "RCV-6TPA-8W3C" };
}

export async function saveScannedReceipt(input: unknown): Promise<Result<{ id: string }>> {
  const parsed = scannedSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  await wait();
  return { ok: true, id: "RCV-4M8T-2PHV" };
}

export async function transferReceipt(id: string, rawEmail: string, rawNote?: string): Promise<Result<{ to: string }>> {
  void id;
  void rawNote;
  const to = emailSchema.safeParse(rawEmail);
  if (!to.success) return { ok: false, error: "Enter a valid email address", field: "email" };
  if (to.data === VIEWER.email) return { ok: false, error: "You already own this receipt", field: "email" };
  await wait();
  return { ok: true, to: to.data };
}

export async function loadMoreReceipts(tab: Tab, q: string, cursor: string): Promise<Result<{ rows: ListRow[]; nextCursor: string | null }>> {
  void tab;
  void q;
  void cursor;
  await wait(300);
  return { ok: true, rows: [], nextCursor: null };
}

