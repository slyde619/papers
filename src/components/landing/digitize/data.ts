import { formatMoney, sumItems } from "@/lib/money";

export type DigitizeItem = {
  qty: number;
  description: string;
  name?: string;
  unitPrice: number;
};

export type DigitizeData = {
  shop: string;
  address: { street: string; area: string; city: string };
  billTo: { name: string; lines: string[]; email: string };
  payment: { method: string; status: string };
  invoice: { number: string; date: string; dueDate: string };
  items: DigitizeItem[];
  vatRate: number;
  currency: string;
  imei: string;
  papersId: string;
};

export const DIGITIZE_DEMO: DigitizeData = {
  shop: "Ola Gadgets",
  address: { street: "Shop 14, Computer Village", area: "Ikeja", city: "Lagos" },
  billTo: { name: "Amaka Obi", lines: ["Lekki Phase 1", "Lagos"], email: "amaka.obi@example.com" },
  payment: { method: "Bank transfer", status: "In full" },
  invoice: { number: "INV-0418", date: "2025-02-03", dueDate: "2025-02-03" },
  items: [
    { qty: 1, description: "iPhone 15 Pro 256GB", name: "iPhone 15 Pro, 256 GB", unitPrice: 165_000_000 },
    { qty: 1, description: "Phone case", unitPrice: 1_500_000 },
    { qty: 1, description: "Screen guard", unitPrice: 500_000 },
  ],
  vatRate: 7.5,
  currency: "NGN",
  imei: "353918114820196",
  papersId: "RCV-4M8T-2PHV",
};

export const BLOCKS = {
  header: { top: 36, height: 32 },
  address: { top: 72, height: 36 },
  info: { top: 148, height: 88 },
  items: { top: 264, height: 140 },
  totals: { top: 404, height: 96 },
  signature: { top: 500, height: 70 },
  terms: { top: 600, height: 54 },
} as const;

export const STAGE = { width: 600, height: 690 } as const;

export function totals(d: DigitizeData) {
  const subtotal = sumItems(d.items);
  const vat = Math.round((subtotal * d.vatRate) / 100);
  return { subtotal, vat, total: subtotal + vat };
}

export const plain = (minor: number) =>
  (minor / 100).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (minor: number, currency: string) => formatMoney(minor, currency);

export const moneyWhole = (minor: number, currency: string) =>
  money(minor, currency).replace(/\.00$/, "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(iso: string) {
  // Manual parse: timezone-safe
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}
export function paperDate(iso: string) {
  const { y, m, d } = parts(iso);
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}
export function papersDate(iso: string) {
  const { y, m, d } = parts(iso);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function spacedImei(imei: string) {
  return imei.length === 15 ? `${imei.slice(0, 2)} ${imei.slice(2, 8)} ${imei.slice(8, 14)} ${imei.slice(14)}` : imei;
}

export const at = (b: { top: number; height: number }) => ({ top: b.top, height: b.height });
