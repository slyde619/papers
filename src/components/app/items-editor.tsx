"use client";
import { Plus, Trash } from "@phosphor-icons/react";
import { formatMoney, toMinor } from "@/lib/money";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/lib/cn";

export type DraftItem = { key: string; name: string; qty: string; price: string };

let k = 0;
export const newDraftItem = (p: Partial<Omit<DraftItem, "key">> = {}): DraftItem => ({ key: `i${++k}`, name: "", qty: "1", price: "", ...p });

export const parseAmount = (s: string) => {
  const n = Number(s.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};

export function draftToItems(items: DraftItem[]) {
  return items
    .filter((i) => i.name.trim() || i.price.trim())
    .map((i) => ({ name: i.name.trim(), qty: parseAmount(i.qty) || 0, unitPrice: toMinor(parseAmount(i.price) || 0) }));
}

export function ItemsEditor({
  items,
  setItems,
  currency,
  errorKey,
  disabled,
}: {
  items: DraftItem[];
  setItems: (fn: (prev: DraftItem[]) => DraftItem[]) => void;
  currency: string;
  errorKey?: string | null;
  disabled?: boolean;
}) {
  const update = (key: string, patch: Partial<DraftItem>) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-medium">Items</legend>
      <ul className="mt-2 flex flex-col gap-3">
        {items.map((it, idx) => {
          const line = Math.round((parseAmount(it.qty) || 0) * toMinor(parseAmount(it.price) || 0));
          const bad = errorKey === `items.${idx}`;
          return (
            <li key={it.key} className={cn("rounded-lg bg-surface p-3 ring-1", bad ? "ring-danger" : "ring-line-soft")}>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`${it.key}-name`}>Item {idx + 1} name</label>
                <input
                  id={`${it.key}-name`}
                  value={it.name}
                  onChange={(e) => update(it.key, { name: e.target.value })}
                  placeholder="Item name"
                  maxLength={120}
                  className={cn(inputClass, "h-11 border-transparent bg-fill focus:bg-surface")}
                />
                <button
                  type="button"
                  aria-label={`Remove item ${idx + 1}`}
                  disabled={items.length === 1}
                  onClick={() => setItems((prev) => prev.filter((i) => i.key !== it.key))}
                  className="pressable grid size-11 shrink-0 place-items-center rounded-full text-fg-2 hover:bg-fill hover:text-danger disabled:opacity-30"
                >
                  <Trash weight="bold" className="size-[18px]" aria-hidden />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-2">
                <label className="sr-only" htmlFor={`${it.key}-qty`}>Item {idx + 1} quantity</label>
                <input
                  id={`${it.key}-qty`}
                  value={it.qty}
                  onChange={(e) => update(it.key, { qty: e.target.value })}
                  inputMode="decimal"
                  placeholder="Qty"
                  className={cn(inputClass, "h-11 border-transparent bg-fill text-center tnum focus:bg-surface")}
                />
                <label className="sr-only" htmlFor={`${it.key}-price`}>Item {idx + 1} unit price</label>
                <input
                  id={`${it.key}-price`}
                  value={it.price}
                  onChange={(e) => update(it.key, { price: e.target.value })}
                  inputMode="decimal"
                  placeholder="Unit price"
                  className={cn(inputClass, "h-11 border-transparent bg-fill tnum focus:bg-surface")}
                />
                <span className="min-w-[96px] text-right text-[15px] tnum" aria-label={`Line total ${formatMoney(line, currency)}`}>
                  {formatMoney(line, currency)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setItems((prev) => [...prev, newDraftItem()])}
        disabled={items.length >= 100}
        className="pressable mt-3 inline-flex h-11 items-center gap-2 rounded-full px-3 text-[15px] font-medium text-accent hover:bg-accent-soft"
      >
        <Plus weight="bold" className="size-4" aria-hidden /> Add item
      </button>
    </fieldset>
  );
}

export function Totals({ subtotal, tax, currency, taxLabel = "Tax" }: { subtotal: number; tax: number; currency: string; taxLabel?: string }) {
  return (
    <dl className="flex flex-col gap-1.5 rounded-lg bg-surface p-4 text-[15px] ring-1 ring-line-soft">
      <div className="flex justify-between text-fg-2">
        <dt>Subtotal</dt>
        <dd className="tnum">{formatMoney(subtotal, currency)}</dd>
      </div>
      <div className="flex justify-between text-fg-2">
        <dt>{taxLabel}</dt>
        <dd className="tnum">{formatMoney(tax, currency)}</dd>
      </div>
      <div className="mt-1 flex items-baseline justify-between">
        <dt className="font-medium">Total</dt>
        <dd className="text-xl font-medium tnum">{formatMoney(subtotal + tax, currency)}</dd>
      </div>
    </dl>
  );
}
