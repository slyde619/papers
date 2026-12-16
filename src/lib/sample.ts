export const SAMPLE = {
  id: "RCV-7K2Q-91XD",
  issuerName: "Lekki Gadget Hub",
  source: "issued" as const,
  currency: "NGN",
  items: [
    { name: "Phone, 256 GB, graphite", qty: 1, unitPrice: 84500000 },
    { name: "Tempered glass screen protector", qty: 1, unitPrice: 1200000 },
  ],
  subtotal: 85700000,
  tax: 6427500,
  total: 92127500,
  purchasedAt: new Date("2026-03-12T10:24:00Z"),
  note: "12-month manufacturer warranty. Keep this receipt for claims.",
  chain: [
    { kind: "issued" as const, from: null, to: "amara.okafor@example.com", at: new Date("2026-03-12T10:24:00Z"), note: null },
    { kind: "transferred" as const, from: "amara.okafor@example.com", to: "tomi.adeyemi@example.com", at: new Date("2026-11-04T16:02:00Z"), note: "Sold with the phone" },
  ],
};

export const SAMPLE_SCAN = {
  id: "RCV-4M8T-2PHV",
  issuerName: "Iya Basira Kitchen",
  source: "scanned" as const,
  currency: "NGN",
  items: [
    { name: "Jollof rice with chicken", qty: 2, unitPrice: 300000 },
    { name: "Dodo, extra portion", qty: 1, unitPrice: 85000 },
    { name: "Zobo, 50cl", qty: 2, unitPrice: 50000 },
  ],
  subtotal: 785000,
  tax: 0,
  total: 785000,
  purchasedAt: new Date("2026-09-21T13:40:00Z"),
  note: null,
  chain: [{ kind: "scanned" as const, from: null, to: "kunle.bello@example.com", at: new Date("2026-12-01T09:12:00Z"), note: null }],
};
