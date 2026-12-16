import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { MerchantTile } from "@/components/receipt-view";
import { LinkPending } from "./link-pending";
import { formatMoney } from "@/lib/money";
import type { ListRow } from "@/lib/data";

const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function ReceiptRow({ r, tab }: { r: ListRow; tab: "owned" | "issued" | "past" }) {
  const more = r.itemCount > 1 ? ` and ${r.itemCount - 1} more` : "";
  const sub = tab === "issued" ? `To ${r.ownerEmail}` : `${r.firstItem ?? "No items"}${more}`;
  return (
    <li className="cv-auto">
      <Link
        href={`/app/r/${r.id}`}
        className="pressable group relative isolate flex h-[72px] items-center gap-3 rounded-lg px-3 hover:bg-surface active:bg-surface"
      >
        <LinkPending className="rounded-lg bg-surface" />
        <MerchantTile name={r.issuerName} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate text-[15px] font-medium">{r.issuerName}</p>
            <p className="shrink-0 text-[15px] font-medium tnum">{formatMoney(r.total, r.currency)}</p>
          </div>
          <div className="flex items-baseline justify-between gap-3 text-sm text-fg-2">
            <p className="min-w-0 truncate">{sub}</p>
            <p className="shrink-0 tnum">{short.format(r.purchasedAt)}</p>
          </div>
        </div>
        <CaretRight weight="bold" className="size-4 shrink-0 text-fg-3 max-sm:hidden" aria-hidden />
      </Link>
    </li>
  );
}

export function RowSkeleton() {
  return (
    <li className="flex h-[72px] items-center gap-3 px-3" aria-hidden>
      <span className="skeleton size-11 shrink-0 !rounded-md" />
      <span className="flex flex-1 flex-col gap-2">
        <span className="flex justify-between gap-6"><span className="skeleton h-4 w-2/5" /><span className="skeleton h-4 w-20" /></span>
        <span className="flex justify-between gap-6"><span className="skeleton h-3.5 w-3/5" /><span className="skeleton h-3.5 w-16" /></span>
      </span>
    </li>
  );
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul className="-mx-3" role="status" aria-label="Loading receipts">
      {Array.from({ length: rows }, (_, i) => <RowSkeleton key={i} />)}
    </ul>
  );
}
