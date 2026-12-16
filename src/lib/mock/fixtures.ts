import type { Receipt, Transfer, User } from "@/lib/types";
import { SAMPLE, SAMPLE_SCAN } from "@/lib/sample";

export const VIEWER: User = {
  id: "u_tomi",
  email: "tomi.adeyemi@example.com",
  name: "Tomi Adeyemi",
  businessName: "Tomi Gadgets",
  createdAt: new Date("2026-01-08T09:00:00Z"),
};

const FAKE_HASH = "9f2c1e7a4b0d3f58e6a1c2b7d4e9f0a3b6c8d1e2f4a7b9c0d3e5f6a8b1c2d4e7";

function fromSample(s: typeof SAMPLE | typeof SAMPLE_SCAN): { receipt: Receipt; history: Transfer[] } {
  const { chain, ...base } = s;
  return {
    receipt: { ...base, issuerUserId: null, ownerEmail: chain.at(-1)!.to, hash: FAKE_HASH, createdAt: base.purchasedAt },
    history: chain.map((c, i) => ({ id: `${s.id}-${i}`, receiptId: s.id, kind: c.kind, fromEmail: c.from, toEmail: c.to, note: c.note, createdAt: c.at })),
  };
}

function issued(
  id: string,
  issuerName: string,
  items: Receipt["items"],
  at: string,
  chain: { to: string; from?: string; at: string; note?: string }[],
  issuerUserId: string | null = null,
): { receipt: Receipt; history: Transfer[] } {
  const subtotal = items.reduce((n, i) => n + i.qty * i.unitPrice, 0);
  const tax = Math.round(subtotal * 0.075);
  const date = new Date(at);
  return {
    receipt: {
      id, issuerUserId, issuerName, ownerEmail: chain.at(-1)!.to, source: "issued", currency: "NGN", items,
      subtotal, tax, total: subtotal + tax, purchasedAt: date, note: null, hash: FAKE_HASH, createdAt: date,
    },
    history: chain.map((c, i) => ({
      id: `${id}-${i}`, receiptId: id, kind: i === 0 ? "issued" : "transferred", fromEmail: c.from ?? null, toEmail: c.to, note: c.note ?? null, createdAt: new Date(c.at),
    })),
  };
}

const me = VIEWER.email;

export const RECEIPTS: { receipt: Receipt; history: Transfer[] }[] = [
  fromSample(SAMPLE),
  { ...fromSample(SAMPLE_SCAN), receipt: { ...fromSample(SAMPLE_SCAN).receipt, ownerEmail: me } },
  issued("RCV-9QZ4-3HMB", "Yaba Book Depot", [
    { name: "Things Fall Apart, paperback", qty: 1, unitPrice: 650000 },
    { name: "Exercise books, 80 leaves", qty: 6, unitPrice: 85000 },
    { name: "HB pencils, box of 12", qty: 1, unitPrice: 180000 },
  ], "2026-10-02T11:15:00Z", [{ to: me, at: "2026-10-02T11:15:00Z" }]),
  issued("RCV-2B7N-K4RS", "Ikeja Power Tools", [
    { name: "Inverter, 3.5 kVA", qty: 1, unitPrice: 41500000 },
    { name: "Installation", qty: 1, unitPrice: 2500000 },
  ], "2026-06-19T15:40:00Z", [
    { to: me, at: "2026-06-19T15:40:00Z" },
    { from: me, to: "chidi.nwosu@example.com", at: "2026-11-28T10:05:00Z", note: "Sold with the inverter" },
  ]),
  issued("RCV-6TPA-8W3C", VIEWER.businessName!, [
    { name: "Laptop charger, 65 W", qty: 1, unitPrice: 2800000 },
  ], "2026-12-09T13:22:00Z", [{ to: "bisi.lawal@example.com", at: "2026-12-09T13:22:00Z" }], VIEWER.id),
];
