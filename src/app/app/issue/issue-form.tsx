"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { issueReceipt } from "@/lib/actions";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { CURRENCIES, sumItems } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { ItemsEditor, Totals, draftToItems, newDraftItem, parseAmount, type DraftItem } from "@/components/app/items-editor";

export function IssueForm({ businessName }: { businessName: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [currency, setCurrency] = useState<string>("NGN");
  const [taxRate, setTaxRate] = useState("7.5");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<DraftItem[]>(() => [newDraftItem()]);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [pending, start] = useTransition();
  const lock = useSubmitLock();

  const parsedItems = draftToItems(items);
  const subtotal = sumItems(parsedItems);
  const rate = parseAmount(taxRate) || 0;
  const tax = Math.round((subtotal * rate) / 100);

  return (
    <form
      className="mt-6 flex flex-col gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || !lock.acquire()) return;
        start(async () => {
          setError(null);
          try {
            const res = await issueReceipt({ customerEmail: email, currency, taxRate: rate, items: parsedItems, note: note || undefined });
            if (!res.ok) return setError({ msg: res.error, field: res.field });
            toast.success(`Receipt sent to ${email.trim().toLowerCase()}`);
            router.push(`/app/r/${res.id}`);
          } catch {
            setError({ msg: "Couldn't send the receipt. Nothing was issued. Check your connection and try again." });
          } finally {
            lock.release();
          }
        });
      }}
    >
      <p className="-mt-3 text-fg-2">
        Issuing as <span className="font-medium text-fg">{businessName}</span>
      </p>
      <Field
        label="Customer email"
        type="email"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder="customer@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error?.field === "customerEmail" ? error.msg : null}
        hint="They become the owner. No app install needed."
      />
      <ItemsEditor items={items} setItems={setItems} currency={currency} errorKey={error?.field?.match(/^items\.\d+/)?.[0]} disabled={pending} />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="currency" className="text-sm font-medium">Currency</label>
          <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tax" className="text-sm font-medium">Tax rate (%)</label>
          <input id="tax" inputMode="decimal" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className={`${inputClass} tnum`} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium">
          Note <span className="font-normal text-fg-2">(optional)</span>
        </label>
        <input id="note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Warranty, return policy, order number" className={inputClass} />
      </div>
      <Totals subtotal={subtotal} tax={tax} currency={currency} taxLabel={`Tax (${rate}%)`} />
      <div>
        <p className="min-h-5 text-sm text-danger" aria-live="polite">
          {error && error.field !== "customerEmail" ? error.msg : ""}
        </p>
        <Button type="submit" size="lg" className="mt-2 w-full" loading={pending} disabled={!email.trim() || parsedItems.length === 0}>
          Send receipt
        </Button>
      </div>
    </form>
  );
}
