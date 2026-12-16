import type { ReactNode } from "react";
import { SealCheck, Camera } from "@phosphor-icons/react/dist/ssr";
import type { LineItem } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { initials } from "@/lib/mask";
import { cn } from "@/lib/cn";

export type ReceiptViewData = {
  id: string;
  issuerName: string;
  source: "issued" | "scanned";
  currency: string;
  items: LineItem[];
  subtotal: number;
  tax: number;
  total: number;
  purchasedAt: Date | number;
  note?: string | null;
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export function formatDate(d: Date | number) {
  return dateFmt.format(typeof d === "number" ? new Date(d) : d);
}

export function MerchantTile({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-md bg-fill text-fg font-semibold"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}

export function SourceLine({ source, issuerName }: { source: "issued" | "scanned"; issuerName: string }) {
  return source === "issued" ? (
    <span className="flex min-w-0 items-center gap-1.5 text-ok">
      <SealCheck weight="fill" className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0 truncate">Issued by {issuerName}</span>
    </span>
  ) : (
    <span className="flex min-w-0 items-center gap-1.5 text-fg-2">
      <Camera weight="bold" className="size-4 shrink-0" aria-hidden />
      Digitized from a photo
    </span>
  );
}

export function ReceiptView({
  r,
  qr,
  owner,
  className,
}: {
  r: ReceiptViewData;
  qr?: ReactNode;
  owner?: ReactNode;
  className?: string;
}) {
  return (
    <article
      aria-label={`Receipt ${r.id} from ${r.issuerName}`}
      className={cn("perforated relative w-full bg-surface text-fg rounded-t-xl pb-6 shadow-[var(--shadow-card)]", className)}
    >
      <header className="flex items-center gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <MerchantTile name={r.issuerName} />
        <div className="min-w-0">
          <h2 className="truncate text-base font-medium">{r.issuerName}</h2>
          <p className="text-sm text-fg-2 tnum">{formatDate(r.purchasedAt)}</p>
        </div>
      </header>

      <ul className="mt-5 flex flex-col gap-3 px-5 sm:px-6">
        {r.items.map((it, i) => (
          <li key={i} className="flex items-start justify-between gap-4 text-sm">
            <div className="min-w-0">
              <p className="break-words">{it.name}</p>
              {it.qty !== 1 ? (
                <p className="text-fg-2 tnum">
                  {it.qty} × {formatMoney(it.unitPrice, r.currency)}
                </p>
              ) : null}
            </div>
            <span className="shrink-0 tnum">{formatMoney(Math.round(it.qty * it.unitPrice), r.currency)}</span>
          </li>
        ))}
      </ul>

      <div className="mx-5 my-4 border-t border-dashed border-line sm:mx-6" />

      <dl className="flex flex-col gap-1.5 px-5 text-sm sm:px-6">
        <div className="flex justify-between gap-4 text-fg-2">
          <dt>Subtotal</dt>
          <dd className="tnum">{formatMoney(r.subtotal, r.currency)}</dd>
        </div>
        {r.tax > 0 ? (
          <div className="flex justify-between gap-4 text-fg-2">
            <dt>Tax</dt>
            <dd className="tnum">{formatMoney(r.tax, r.currency)}</dd>
          </div>
        ) : null}
        <div className="mt-1 flex items-baseline justify-between gap-4">
          <dt className="font-medium">Total</dt>
          <dd className="text-xl font-medium tnum">{formatMoney(r.total, r.currency)}</dd>
        </div>
      </dl>

      <div className="mx-5 my-4 border-t border-dashed border-line sm:mx-6" />

      <footer className="flex items-center gap-4 px-5 sm:px-6">
        {qr}
        <dl className="min-w-0 flex-1 text-sm">
          <dt className="text-fg-2">Receipt ID</dt>
          <dd className="font-mono text-[15px] tracking-tight">{r.id}</dd>
          {owner ? (
            <>
              <dt className="mt-2 text-fg-2">Owner</dt>
              <dd className="min-w-0">{owner}</dd>
            </>
          ) : null}
          <dd className="mt-2">
            <SourceLine source={r.source} issuerName={r.issuerName} />
          </dd>
        </dl>
      </footer>
    </article>
  );
}
