import { createHash } from "node:crypto";
import type { QueryFilter } from "mongoose";
import type { ListRow, Receipt, Tab, Transfer } from "@/lib/types";
import { newId, newReceiptId } from "@/lib/ids";
import { appUrl } from "@/lib/app-url";
import { db } from "./db";
import { ReceiptModel } from "./models/receipt";
import { TransferModel } from "./models/transfer";
import { sendMail } from "./mail";

export const PAGE_SIZE = 30;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function fingerprint(r: Pick<Receipt, "id" | "issuerName" | "source" | "currency" | "items" | "subtotal" | "tax" | "total" | "purchasedAt">) {
  const canonical = JSON.stringify({
    id: r.id,
    issuerName: r.issuerName,
    source: r.source,
    currency: r.currency,
    items: r.items.map((i) => ({ name: i.name, qty: i.qty, unitPrice: i.unitPrice })),
    subtotal: r.subtotal,
    tax: r.tax,
    total: r.total,
    purchasedAt: new Date(r.purchasedAt).toISOString(),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function toReceipt(doc: Receipt): Receipt {
  return {
    id: doc.id,
    issuerUserId: doc.issuerUserId ?? null,
    issuerName: doc.issuerName,
    ownerEmail: doc.ownerEmail,
    source: doc.source,
    currency: doc.currency,
    items: doc.items.map((i) => ({ name: i.name, qty: i.qty, unitPrice: i.unitPrice })),
    subtotal: doc.subtotal,
    tax: doc.tax,
    total: doc.total,
    purchasedAt: new Date(doc.purchasedAt),
    note: doc.note ?? null,
    hash: doc.hash,
    createdAt: new Date(doc.createdAt),
  };
}

function toTransfer(doc: Transfer): Transfer {
  return {
    id: doc.id,
    receiptId: doc.receiptId,
    kind: doc.kind,
    fromEmail: doc.fromEmail ?? null,
    toEmail: doc.toEmail,
    note: doc.note ?? null,
    createdAt: new Date(doc.createdAt),
  };
}

export async function getReceiptWithHistory(id: string): Promise<{ receipt: Receipt; history: Transfer[]; intact: boolean } | null> {
  await db();
  const doc = await ReceiptModel.findOne({ id }).lean();
  if (!doc) return null;
  const receipt = toReceipt(doc);
  const history = (await TransferModel.find({ receiptId: id }).sort({ createdAt: 1, _id: 1 }).lean()).map(toTransfer);
  return { receipt, history, intact: fingerprint(receipt) === receipt.hash };
}

type Cursor = { createdAt: Date; id: string };

function parseCursor(cursor?: string | null): Cursor | null {
  if (!cursor) return null;
  const [ms, id] = cursor.split("|");
  const time = Number(ms);
  if (!Number.isFinite(time) || !id) return null;
  return { createdAt: new Date(time), id };
}

export async function listReceipts(opts: { tab: Tab; email: string; userId: string; q?: string; cursor?: string | null }): Promise<{ rows: ListRow[]; nextCursor: string | null }> {
  await db();
  const filter: QueryFilter<Receipt> = {};
  if (opts.tab === "owned") filter.ownerEmail = opts.email;
  if (opts.tab === "issued") filter.issuerUserId = opts.userId;
  if (opts.tab === "past") {
    const passed = await TransferModel.find({ fromEmail: opts.email }).distinct("receiptId");
    filter.id = { $in: passed as string[] };
    filter.ownerEmail = { $ne: opts.email };
  }

  const term = opts.q?.trim();
  if (term) {
    const rx = { $regex: escapeRegex(term), $options: "i" };
    filter.$or = [{ id: rx }, { issuerName: rx }, { ownerEmail: rx }, { "items.name": rx }];
  }

  const cursor = parseCursor(opts.cursor);
  if (cursor) {
    filter.$and = [{ $or: [{ createdAt: { $lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { $lt: cursor.id } }] }];
  }

  const docs = await ReceiptModel.find(filter)
    .sort({ createdAt: -1, id: -1 })
    .limit(PAGE_SIZE + 1)
    .lean();
  const hasMore = docs.length > PAGE_SIZE;
  const page = hasMore ? docs.slice(0, PAGE_SIZE) : docs;

  const rows: ListRow[] = page.map((d) => ({
    id: d.id,
    issuerName: d.issuerName,
    ownerEmail: d.ownerEmail,
    source: d.source,
    currency: d.currency,
    total: d.total,
    purchasedAt: new Date(d.purchasedAt).getTime(),
    createdAt: new Date(d.createdAt).getTime(),
    itemCount: d.items.length,
    firstItem: d.items[0]?.name ?? null,
  }));

  const last = page.at(-1);
  const nextCursor = hasMore && last ? `${new Date(last.createdAt).getTime()}|${last.id}` : null;
  return { rows, nextCursor };
}

type NewReceipt = Pick<Receipt, "issuerUserId" | "issuerName" | "ownerEmail" | "source" | "currency" | "items" | "subtotal" | "tax" | "total" | "purchasedAt" | "note"> & { initialKind: Transfer["kind"] };

async function insertReceipt(input: NewReceipt): Promise<{ id: string }> {
  await db();
  const { initialKind, ...fields } = input;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate: Receipt = {
      ...fields,
      id: newReceiptId(),
      hash: "",
      createdAt: new Date(),
    };
    candidate.hash = fingerprint(candidate);
    try {
      await ReceiptModel.create(candidate);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) continue;
      throw error;
    }
    try {
      await TransferModel.create({
        id: `t_${newId()}`,
        receiptId: candidate.id,
        kind: initialKind,
        fromEmail: null,
        toEmail: input.ownerEmail,
        note: null,
        createdAt: initialKind === "issued" ? input.purchasedAt : new Date(),
      });
    } catch (error) {
      await ReceiptModel.deleteOne({ id: candidate.id });
      throw error;
    }
    return { id: candidate.id };
  }
  throw new Error("Could not allocate a receipt ID");
}

export async function issueReceipt(input: {
  issuerUserId: string;
  issuerName: string;
  customerEmail: string;
  currency: string;
  items: Receipt["items"];
  taxRate: number;
  purchasedAt?: number;
  note?: string;
}) {
  const subtotal = input.items.reduce((sum, i) => sum + Math.round(i.qty * i.unitPrice), 0);
  const tax = Math.round((subtotal * input.taxRate) / 100);
  const purchasedAt = input.purchasedAt ? new Date(input.purchasedAt) : new Date();
  const created = await insertReceipt({
    issuerUserId: input.issuerUserId,
    issuerName: input.issuerName,
    ownerEmail: input.customerEmail,
    source: "issued",
    currency: input.currency,
    items: input.items,
    subtotal,
    tax,
    total: subtotal + tax,
    purchasedAt,
    note: input.note?.trim() || null,
    initialKind: "issued",
  });

  await sendMail({
    to: input.customerEmail,
    subject: `Your receipt ${created.id} from ${input.issuerName}`,
    text: [
      `${input.issuerName} issued you a receipt.`,
      "",
      `Receipt: ${created.id}`,
      `Total: ${(subtotal + tax) / 100} ${input.currency}`,
      `Check it any time: ${appUrl()}/verify/${created.id}`,
      "",
      "If you sell or gift the item, you can pass the receipt on to its next owner.",
    ].join("\n"),
  });

  return created;
}

export async function saveScannedReceipt(input: {
  ownerEmail: string;
  merchant: string;
  currency: string;
  items: Receipt["items"];
  taxAmount?: number;
  purchasedAt?: number;
}) {
  const subtotal = input.items.reduce((sum, i) => sum + Math.round(i.qty * i.unitPrice), 0);
  const tax = input.taxAmount ?? 0;
  const purchasedAt = input.purchasedAt ? new Date(input.purchasedAt) : new Date();
  return insertReceipt({
    issuerUserId: null,
    issuerName: input.merchant,
    ownerEmail: input.ownerEmail,
    source: "scanned",
    currency: input.currency,
    items: input.items,
    subtotal,
    tax,
    total: subtotal + tax,
    purchasedAt,
    note: null,
    initialKind: "scanned",
  });
}

export type TransferOutcome = { ok: true; to: string } | { ok: false; error: string; status: number };

export async function transferReceipt(opts: { id: string; fromEmail: string; toEmail: string; note?: string }): Promise<TransferOutcome> {
  await db();
  const updated = await ReceiptModel.findOneAndUpdate(
    { id: opts.id, ownerEmail: opts.fromEmail },
    { $set: { ownerEmail: opts.toEmail } },
    { new: true },
  ).lean();
  if (!updated) {
    const exists = await ReceiptModel.exists({ id: opts.id });
    return exists
      ? { ok: false, error: "Only the current owner can transfer this receipt", status: 409 }
      : { ok: false, error: "No receipt with this ID", status: 404 };
  }
  await TransferModel.create({
    id: `t_${newId()}`,
    receiptId: opts.id,
    kind: "transferred",
    fromEmail: opts.fromEmail,
    toEmail: opts.toEmail,
    note: opts.note?.trim() || null,
    createdAt: new Date(),
  });
  await sendMail({
    to: opts.toEmail,
    subject: `A receipt was transferred to you: ${opts.id}`,
    text: [
      `${opts.fromEmail} transferred receipt ${opts.id} from ${updated.issuerName} to you.`,
      "",
      `Check it any time: ${appUrl()}/verify/${opts.id}`,
      "",
      "You can pass it on again when you sell or gift the item.",
    ].join("\n"),
  });
  return { ok: true, to: opts.toEmail };
}
