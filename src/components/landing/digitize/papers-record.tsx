import { Camera } from "@phosphor-icons/react/dist/ssr";
import { initials, maskEmail } from "@/lib/mask";
import {
  BLOCKS,
  DIGITIZE_DEMO,
  at,
  money,
  papersDate,
  spacedImei,
  totals,
  type DigitizeData,
} from "./data";

const blk = "absolute inset-x-10";
const label = "font-mono text-[10.5px] font-medium tracking-[0.14em] text-fg-2";
const row = "flex h-[35px] items-center justify-between";
const sub = "self-center text-right text-[13px] text-fg-2";

function DecorativeQr() {
  return (
    <span className="rounded-sm bg-fg p-1.25 leading-none text-bg">
      <svg
        width="54"
        height="54"
        viewBox="0 0 21 21"
        aria-hidden
        shapeRendering="crispEdges"
      >
        <path fill="currentColor" d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z" />
        <path className="fill-fg" d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z" />
        <path
          fill="currentColor"
          d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h2v2H9zM8 4h1v3H8zM10 5h2v1h-2zM9 8h3v1H9zM1 9h2v1H1zM4 8h2v2H4zM14 9h2v2h-2zM18 8h2v1h-2zM9 11h1v3H9zM12 12h3v1h-3zM16 13h2v2h-2zM11 15h2v2h-2zM9 18h2v2H9zM14 17h2v1h-2zM18 18h2v2h-2zM13 19h1v1h-1z"
        />
      </svg>
    </span>
  );
}

export function PapersRecord({
  data = DIGITIZE_DEMO,
}: {
  data?: DigitizeData;
}) {
  const { subtotal, vat, total } = totals(data);
  const cur = data.currency;
  return (
    <div className="absolute inset-0 rounded-lg border border-line-soft bg-surface text-sm text-fg shadow-(--shadow-card)">
      <div
        className={`${blk} flex items-center justify-between`}
        style={at(BLOCKS.header)}
      >
        <span className="inline-flex items-center gap-2.5">
          <span className="inline-flex size-7 items-center justify-center rounded-[7px] bg-fill text-[11px] font-semibold">
            {initials(data.shop)}
          </span>
          <span className="text-lg font-semibold tracking-[-0.01em]">
            {data.shop}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line-soft px-2.5 py-1 text-[13px] text-fg-2">
          <Camera weight="bold" className="size-3.5" aria-hidden />
          Digitized
        </span>
      </div>

      <div
        className={`${blk} text-[13px] leading-4.5 text-fg-2`}
        style={at(BLOCKS.address)}
      >
        <div>
          {data.address.street}, {data.address.area}
        </div>
        <div>
          Invoice {data.invoice.number} · {papersDate(data.invoice.date)}
        </div>
      </div>

      <div
        className={`${blk} grid grid-cols-3 gap-4 text-[13px]`}
        style={at(BLOCKS.info)}
      >
        <div className="flex flex-col gap-1">
          <span className={label}>OWNER</span>
          <span className="font-semibold">{data.billTo.name}</span>
          <span className="text-fg-2">{maskEmail(data.billTo.email)}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className={label}>PAID</span>
          <span className="font-semibold">{data.payment.method}</span>
          <span className="text-fg-2">{data.payment.status}</span>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className={label}>PAPERS ID</span>
          <span className="font-mono font-semibold">{data.papersId}</span>
          <span className="text-fg-2">{papersDate(data.invoice.date)}</span>
        </div>
      </div>

      <div className={`${blk} flex flex-col`} style={at(BLOCKS.items)}>
        <div className={`${row} border-b border-line-soft ${label}`}>
          <span>ITEM</span>
          <span>AMOUNT</span>
        </div>
        {data.items.map((i, n) => (
          <div
            key={i.description}
            className={`${row} ${n < data.items.length - 1 ? "border-b border-line-soft" : ""}`}
          >
            <span>{i.name ?? i.description}</span>
            <span className="tnum">{money(i.qty * i.unitPrice, cur)}</span>
          </div>
        ))}
      </div>

      <div
        className={`${blk} grid grid-cols-[1fr_auto] grid-rows-[28px_28px_40px] gap-x-6 border-t border-line-soft`}
        style={at(BLOCKS.totals)}
      >
        <span className={sub}>Subtotal</span>
        <span className={`${sub} tnum`}>{money(subtotal, cur)}</span>
        <span className={sub}>VAT {data.vatRate}%</span>
        <span className={`${sub} tnum`}>{money(vat, cur)}</span>
        <span className="self-center text-right">Total</span>
        <span className="tnum self-center text-right text-[24px] leading-none font-semibold tracking-[-0.02em]">
          {money(total, cur)}
        </span>
      </div>

      <div
        className={`${blk} flex items-center justify-end gap-3.5`}
        style={at(BLOCKS.signature)}
      >
        <span className="text-[13px] text-fg-2">Scan to check the owner</span>
        <DecorativeQr />
      </div>

      <div className={`${blk} flex flex-col gap-1`} style={at(BLOCKS.terms)}>
        <span className={label}>IMEI</span>
        <span className="font-mono text-[15px] font-medium">
          {spacedImei(data.imei)}
        </span>
      </div>
    </div>
  );
}
