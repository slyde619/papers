"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Camera, ImageSquare, ArrowCounterClockwise, WarningCircle, Sparkle } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Extracted } from "@/lib/extract-schema";
import { saveScannedReceipt } from "@/lib/actions";
import { useMockExtract } from "@/lib/mock/extract";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { CURRENCIES, formatMoney, sumItems, toMinor } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { ItemsEditor, Totals, draftToItems, newDraftItem, parseAmount, type DraftItem } from "@/components/app/items-editor";
import { cn } from "@/lib/cn";
import { downscale } from "./downscale";

type Phase = "pick" | "reading" | "review";

function errorText(err: Error | undefined) {
  if (!err) return null;
  try {
    const parsed = JSON.parse(err.message);
    if (typeof parsed?.error === "string") return parsed.error;
  } catch {}
  if (/fetch|network|Failed/i.test(err.message)) return "The connection dropped while reading the receipt. Try again.";
  return "Papers couldn't read that photo. Try again, or retake it in better light.";
}

export function Scanner() {
  const router = useRouter();
  const camRef = useRef<HTMLInputElement>(null);
  const libRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("pick");
  const [photo, setPhoto] = useState<string | null>(null);
  const [prepError, setPrepError] = useState<string | null>(null);

  const [merchant, setMerchant] = useState("");
  const [date, setDate] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [taxAmt, setTaxAmt] = useState("");
  const [items, setItems] = useState<DraftItem[]>(() => [newDraftItem()]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [printedTotal, setPrintedTotal] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<{ msg: string; field?: string } | null>(null);
  const [saving, startSave] = useTransition();
  const lock = useSubmitLock();

  const { object, submit, isLoading, error, stop, clear } = useMockExtract({
    onFinish: ({ object: o }) => {
      if (!o) return;
      if (!o.isReceipt) return;
      loadDraft(o);
      setPhase("review");
    },
  });

  function loadDraft(o: Extracted) {
    setMerchant(o.merchant);
    const d = o.purchasedAt ? o.purchasedAt.slice(0, 10) : "";
    setDate(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "");
    setCurrency((CURRENCIES as readonly string[]).includes(o.currency) ? o.currency : "NGN");
    setTaxAmt(o.tax != null ? String(o.tax) : "");
    setItems(o.items.length ? o.items.map((i) => newDraftItem({ name: i.name, qty: String(i.qty), price: String(i.unitPrice) })) : [newDraftItem()]);
    setWarnings(o.unreadable ?? []);
    setPrintedTotal(o.total != null ? toMinor(o.total) : null);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPrepError(null);
    if (!file.type.startsWith("image/")) return setPrepError("Choose a photo (JPEG, PNG or HEIC).");
    try {
      const data = await downscale(file);
      setPhoto(data);
      setPhase("reading");
      clear();
      submit({ image: data });
    } catch {
      setPrepError("That photo couldn't be opened. Try a different one.");
    }
  }

  function restart() {
    stop();
    clear();
    setPhoto(null);
    setPhase("pick");
    setSaveError(null);
    if (camRef.current) camRef.current.value = "";
    if (libRef.current) libRef.current.value = "";
  }

  const parsedItems = draftToItems(items);
  const subtotal = sumItems(parsedItems);
  const tax = toMinor(parseAmount(taxAmt) || 0);
  const mismatch = printedTotal != null && Math.abs(printedTotal - (subtotal + tax)) > 1;
  const notReceipt = phase === "reading" && !isLoading && object?.isReceipt === false;
  const failed = phase === "reading" && !isLoading && !!error;

  return (
    <div className="mt-6">
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <input ref={libRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFile(e.target.files?.[0])} />

      {phase === "pick" ? (
        <div className="rounded-xl bg-surface p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" onClick={() => camRef.current?.click()} icon={<Camera weight="bold" className="size-5" aria-hidden />}>
              Take a photo
            </Button>
            <Button size="lg" variant="secondary" onClick={() => libRef.current?.click()} icon={<ImageSquare weight="bold" className="size-5" aria-hidden />}>
              Choose a photo
            </Button>
          </div>
          <ul className="mt-6 flex flex-col gap-2 text-sm text-fg-2">
            <li>Lay the receipt flat in good light.</li>
            <li>Fit the whole receipt in the frame, top to bottom.</li>
            <li>Faded or creased is fine. You can fix anything before saving.</li>
          </ul>
          <p className="mt-3 min-h-5 text-sm text-danger" aria-live="polite">{prepError ?? ""}</p>
        </div>
      ) : null}

      {phase !== "pick" && photo ? (
        <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:items-start">
          <div className="relative mx-auto aspect-[3/4] w-[160px] overflow-hidden rounded-lg bg-fill md:sticky md:top-6 md:w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="Your receipt photo" className="size-full object-cover" />
            {isLoading ? <div aria-hidden className="scan-sweep absolute inset-x-0 top-0 h-1/3" /> : null}
          </div>

          <div className="min-w-0">
            {phase === "reading" ? (
              notReceipt ? (
                <Notice
                  title="This doesn't look like a receipt"
                  body="Try a photo of a printed purchase receipt or invoice."
                  onRetry={restart}
                />
              ) : failed ? (
                <Notice title="Couldn't read the receipt" body={errorText(error) ?? ""} onRetry={() => photo && submit({ image: photo })} onRestart={restart} />
              ) : (
                <LivePreview object={object} />
              )
            ) : (
              <form
                noValidate
                className="flex flex-col gap-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (saving || !lock.acquire()) return;
                  startSave(async () => {
                    setSaveError(null);
                    try {
                      const res = await saveScannedReceipt({
                        merchant,
                        currency,
                        items: parsedItems,
                        taxRate: 0,
                        taxAmount: tax,
                        purchasedAt: date ? Date.parse(`${date}T12:00:00Z`) : undefined,
                      });
                      if (!res.ok) return setSaveError({ msg: res.error, field: res.field });
                      toast.success("Receipt saved");
                      router.push(`/app/r/${res.id}`);
                    } catch {
                      setSaveError({ msg: "Couldn't save. Nothing was lost; try again." });
                    } finally {
                      lock.release();
                    }
                  });
                }}
              >
                <div className="flex items-start gap-3 rounded-lg bg-accent-soft p-4 text-sm">
                  <Sparkle weight="fill" className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="font-medium">Check what was read</p>
                    {warnings.length ? (
                      <ul className="mt-1 list-disc pl-4 text-fg-2">
                        {warnings.slice(0, 4).map((w) => <li key={w}>{w}</li>)}
                      </ul>
                    ) : (
                      <p className="mt-0.5 text-fg-2">Correct anything that&rsquo;s wrong before saving.</p>
                    )}
                  </div>
                </div>
                <Field label="Merchant" value={merchant} maxLength={120} onChange={(e) => setMerchant(e.target.value)} error={saveError?.field === "merchant" ? saveError.msg : null} />
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="scan-date" className="text-sm font-medium">Date</label>
                    <input id="scan-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="scan-currency" className="text-sm font-medium">Currency</label>
                    <select id="scan-currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass}>
                      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <ItemsEditor items={items} setItems={setItems} currency={currency} errorKey={saveError?.field?.match(/^items\.\d+/)?.[0]} disabled={saving} />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="scan-tax" className="text-sm font-medium">Tax amount</label>
                  <input id="scan-tax" inputMode="decimal" value={taxAmt} onChange={(e) => setTaxAmt(e.target.value)} placeholder="0.00" className={`${inputClass} tnum`} />
                </div>
                <Totals subtotal={subtotal} tax={tax} currency={currency} />
                {mismatch ? (
                  <p className="-mt-3 flex items-start gap-2 text-sm text-warn">
                    <WarningCircle weight="fill" className="mt-0.5 size-4 shrink-0" aria-hidden />
                    The paper receipt&rsquo;s total was {formatMoney(printedTotal!, currency)}. Check the items and tax.
                  </p>
                ) : null}
                <div>
                  <p className="min-h-5 text-sm text-danger" aria-live="polite">{saveError && saveError.field !== "merchant" ? saveError.msg : ""}</p>
                  <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <Button type="button" variant="secondary" size="lg" onClick={restart} disabled={saving} icon={<ArrowCounterClockwise weight="bold" className="size-5" aria-hidden />}>
                      Retake
                    </Button>
                    <Button type="submit" size="lg" loading={saving} disabled={!merchant.trim() || parsedItems.length === 0}>
                      Save receipt
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

type PartialExtract = Partial<Extracted> | undefined;

function LivePreview({ object }: { object: PartialExtract }) {
  const items = object?.items ?? [];
  return (
    <div aria-live="polite" aria-busy="true">
      <p className="flex items-center gap-2 text-sm text-fg-2">
        <Spinner /> Reading your receipt…
      </p>
      <dl className="mt-5 flex flex-col gap-4 rounded-xl bg-surface p-5">
        <Slot label="Merchant" value={object?.merchant} />
        <Slot label="Date" value={object?.purchasedAt ?? undefined} />
        <div>
          <dt className="text-sm text-fg-2">Items</dt>
          <dd>
            <ul className="mt-1 flex flex-col gap-1.5">
              {items.length === 0 ? (
                <li className="skeleton h-5 w-3/4" />
              ) : (
                items.map((it, i) => (
                  <li key={i} className="seq-in flex h-5 justify-between gap-4 text-[15px]">
                    <span className="min-w-0 truncate">{it?.name ?? ""}</span>
                    <span className="shrink-0 tnum">{it?.unitPrice != null ? `${it.qty ?? 1} × ${it.unitPrice.toLocaleString()}` : ""}</span>
                  </li>
                ))
              )}
            </ul>
          </dd>
        </div>
        <Slot label="Total" value={object?.total != null ? object.total.toLocaleString(undefined, { minimumFractionDigits: 2 }) : undefined} mono />
      </dl>
    </div>
  );
}

function Slot({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-fg-2">{label}</dt>
      <dd className={cn("mt-0.5 h-6 truncate text-base", mono && "tnum")}>{value ? <span className="seq-in inline-block">{value}</span> : <span className="skeleton inline-block h-5 w-1/2 align-middle" />}</dd>
    </div>
  );
}

function Notice({ title, body, onRetry, onRestart }: { title: string; body: string; onRetry: () => void; onRestart?: () => void }) {
  return (
    <div role="alert" className="rounded-xl bg-surface p-5">
      <WarningCircle weight="fill" className="size-7 text-warn" aria-hidden />
      <p className="mt-3 text-lg font-medium">{title}</p>
      <p className="mt-1 text-fg-2">{body}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={onRetry}>Try again</Button>
        {onRestart ? <Button variant="secondary" onClick={onRestart}>Use a different photo</Button> : null}
      </div>
    </div>
  );
}
