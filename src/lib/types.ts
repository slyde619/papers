
export type LineItem = { name: string; qty: number; unitPrice: number };

export type User = {
  id: string;
  email: string;
  name: string | null;
  businessName: string | null;
  createdAt: Date;
};

export type Receipt = {
  id: string;
  issuerUserId: string | null;
  issuerName: string;
  ownerEmail: string;
  source: "issued" | "scanned";
  currency: string;
  items: LineItem[];
  subtotal: number;
  tax: number;
  total: number;
  purchasedAt: Date;
  note: string | null;
  hash: string;
  createdAt: Date;
};

export type Transfer = {
  id: string;
  receiptId: string;
  kind: "issued" | "scanned" | "transferred";
  fromEmail: string | null;
  toEmail: string;
  note: string | null;
  createdAt: Date;
};

export type Tab = "owned" | "issued" | "past";

export type ListRow = {
  id: string;
  issuerName: string;
  ownerEmail: string;
  source: Receipt["source"];
  currency: string;
  total: number;
  purchasedAt: number;
  createdAt: number;
  itemCount: number;
  firstItem: string | null;
};

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string; field?: string };
