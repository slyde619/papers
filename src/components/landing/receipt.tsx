
type LineItem = { label: string; amount: string };
type Owner = { name: string; date: string };

export type ReceiptProps = {
  shop?: string;
  date?: string;
  items?: LineItem[];
  total?: string;
  owners?: Owner[];
  receiptId?: string;
};

const DEMO: Required<ReceiptProps> = {
  shop: "Lekki Gadget Hub",
  date: "12 Mar 2026 · 10:24",
  items: [
    { label: "Phone 256GB", amount: "845,000.00" },
    { label: "Screen guard", amount: "12,000.00" },
    { label: "VAT 7.5%", amount: "64,275.00" },
  ],
  total: "₦921,275.00",
  owners: [
    { name: "Amaka", date: "12 Mar 26" },
    { name: "Tobi", date: "04 Nov 26" },
  ],
  receiptId: "RCV-7K2Q-91XD",
};

const pad = (n: number) => String(n).padStart(2, "0");

export function Receipt({
  shop = DEMO.shop,
  date = DEMO.date,
  items = DEMO.items,
  total = DEMO.total,
  owners = DEMO.owners,
  receiptId = DEMO.receiptId,
}: ReceiptProps) {
  return (
    <div className="relative flex h-[480px] items-end overflow-hidden">
      <div className="receipt-feed relative w-full bg-fg font-mono text-[13px] leading-[1.7] font-medium text-bg uppercase shadow-[0_0_80px_color-mix(in_srgb,var(--accent)_12%,transparent)]">
        <div aria-hidden className="receipt-zig absolute inset-x-0 -top-2.5 rotate-180" />
        <div className="flex flex-col px-6 pt-6 pb-9">
          <div className="text-center text-[14px] font-bold tracking-[0.1em]">{shop}</div>
          <div className="text-center">{date}</div>
          <div aria-hidden className="receipt-dotrule" />
          {items.map((it) => (
            <div key={it.label} className="flex justify-between">
              <span>{it.label}</span>
              <span>{it.amount}</span>
            </div>
          ))}
          <div className="mt-1.5 flex justify-between text-[15px] font-bold">
            <span>Total</span>
            <span>{total}</span>
          </div>
          <div aria-hidden className="receipt-dotrule" />
          <div className="mb-1 flex items-center justify-between">
            <span className="font-bold tracking-[0.1em]">Ownership</span>
            <span className="receipt-stamp inline-block rounded-[4px] bg-accent px-2 py-0.5 text-[12px] font-bold tracking-[0.12em] text-bg">
              Verified
            </span>
          </div>
          {owners.map((o, i) => (
            <div key={`${i}-${o.name}`} className="flex justify-between">
              <span>
                {pad(i + 1)} {o.name}
              </span>
              <span>{o.date}</span>
            </div>
          ))}
          <div className="flex items-center justify-between font-bold">
            <span>{pad(owners.length + 1)} Next owner</span>
            <span className="rounded-[4px] bg-accent px-1.5 text-bg">You?</span>
          </div>
          <div aria-hidden className="receipt-dotrule" />
          <div className="relative flex items-center gap-3.5">
            <svg width="64" height="64" viewBox="0 0 21 21" aria-hidden shapeRendering="crispEdges">
              <path className="fill-bg" d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z" />
              <path className="fill-fg" d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z" />
              <path
                className="fill-bg"
                d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h2v2H9zM8 4h1v3H8zM10 5h2v1h-2zM9 8h3v1H9zM1 9h2v1H1zM4 8h2v2H4zM14 9h2v2h-2zM18 8h2v1h-2zM9 11h1v3H9zM12 12h3v1h-3zM16 13h2v2h-2zM11 15h2v2h-2zM9 18h2v2H9zM14 17h2v1h-2zM18 18h2v2h-2zM13 19h1v1h-1z"
              />
            </svg>
            <div className="flex flex-col">
              <span>Papers ID</span>
              <span className="text-[14px] font-bold">{receiptId}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
