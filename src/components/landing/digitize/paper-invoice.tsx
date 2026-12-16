import { BLOCKS, DIGITIZE_DEMO, at, moneyWhole, paperDate, plain, totals, type DigitizeData } from "./data";

const blk = "absolute inset-x-10";
const cell = "h-[35px] border border-bg/22 px-2.5";
const head = `${cell} bg-bg/6 text-center text-[11px] font-bold tracking-[0.04em]`;
const sumRow = "self-center pr-2.5 text-right";

const CREASES = [
  "linear-gradient(100deg, transparent 47%, color-mix(in srgb, var(--bg) 5%, transparent) 49.5%, color-mix(in srgb, var(--fg) 60%, transparent) 50.2%, transparent 52%)",
  "linear-gradient(180deg, transparent 49%, color-mix(in srgb, var(--bg) 4%, transparent) 50.5%, color-mix(in srgb, var(--fg) 60%, transparent) 51.2%, transparent 52.5%)",
].join(", ");

export function PaperInvoice({ data = DIGITIZE_DEMO }: { data?: DigitizeData }) {
  const { subtotal, vat, total } = totals(data);
  return (
    <div className="absolute inset-0 bg-fg font-[Helvetica,Arial,system-ui,sans-serif] text-[13px] leading-[18px] text-bg">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-2" style={{ background: CREASES }} />

      <div className={`${blk} flex items-center justify-between text-lg font-bold`} style={at(BLOCKS.header)}>
        <span>{data.shop}</span>
        <span>INVOICE</span>
      </div>

      <div className={blk} style={at(BLOCKS.address)}>
        <div>{data.address.street}</div>
        <div>
          {data.address.area}, {data.address.city}
        </div>
      </div>

      <div className={`${blk} grid grid-cols-3 gap-4`} style={at(BLOCKS.info)}>
        <div>
          <div className="font-bold">Bill To</div>
          <div>{data.billTo.name}</div>
          {data.billTo.lines.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
        <div>
          <div className="font-bold">Payment</div>
          <div>{data.payment.method}</div>
          <div>Paid {data.payment.status.toLowerCase()}</div>
        </div>
        <div className="grid grid-cols-[auto_auto] justify-end gap-x-3.5 gap-y-0.5 text-right">
          <span className="font-bold">Invoice #</span>
          <span>{data.invoice.number}</span>
          <span className="font-bold">Invoice Date</span>
          <span>{paperDate(data.invoice.date)}</span>
          <span className="font-bold">Due Date</span>
          <span>{paperDate(data.invoice.dueDate)}</span>
        </div>
      </div>

      <div className={blk} style={at(BLOCKS.items)}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={`${head} w-11`}>QTY</th>
              <th className={head}>DESCRIPTION</th>
              <th className={`${head} w-26`}>UNIT PRICE</th>
              <th className={`${head} w-26`}>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((i) => (
              <tr key={i.description}>
                <td className={`${cell} text-center`}>{i.qty}</td>
                <td className={cell}>{i.description}</td>
                <td className={`${cell} text-right`}>{plain(i.unitPrice)}</td>
                <td className={`${cell} text-right`}>{plain(i.qty * i.unitPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`${blk} grid grid-cols-[1fr_104px] grid-rows-[28px_28px_40px]`} style={at(BLOCKS.totals)}>
        <span className={sumRow}>Subtotal</span>
        <span className={sumRow}>{plain(subtotal)}</span>
        <span className={sumRow}>VAT {data.vatRate}%</span>
        <span className={sumRow}>{plain(vat)}</span>
        <span className={`${sumRow} text-base font-bold`}>TOTAL</span>
        <span className="flex items-center justify-end border border-bg/22 bg-bg/6 pr-2.5 text-sm font-bold">
          {moneyWhole(total, data.currency)}
        </span>
      </div>

      <div className={`${blk} flex items-center justify-end`} style={at(BLOCKS.signature)}>
        <svg width="120" height="56" viewBox="0 0 120 56" fill="none" aria-hidden>
          <path
            d="M8 38c4-16 18-26 24-20s-6 22-14 22-6-12 6-14c8-1 6 10 10 12s6-24 8-26c1 8-4 26 0 28 3 1 6-8 9-10 2-1 1 9 4 9s4-6 8-7c3 0 2 5 5 5 4 0 10-4 14-9m-42 18c12-2 34-3 52-1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className={blk} style={at(BLOCKS.terms)}>
        <div className="font-bold">Terms &amp; Conditions</div>
        <div>No refund after 7 days.</div>
        <div>IMEI: {data.imei}</div>
      </div>
    </div>
  );
}
