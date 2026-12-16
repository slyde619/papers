export const CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR", "CAD"] as const;
export type Currency = (typeof CURRENCIES)[number];

const fmtCache = new Map<string, Intl.NumberFormat>();

export function formatMoney(minor: number, currency: string) {
  let fmt = fmtCache.get(currency);
  if (!fmt) {
    try {
      fmt = new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "narrowSymbol" });
    } catch {
      fmt = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    fmtCache.set(currency, fmt);
  }
  return fmt.format(minor / 100);
}

export const toMinor = (major: number) => Math.round(major * 100);

export function sumItems(items: { qty: number; unitPrice: number }[]) {
  return items.reduce((acc, i) => acc + Math.round(i.qty * i.unitPrice), 0);
}
