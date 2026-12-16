import { SealCheck, SealWarning, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { ReceiptView } from "@/components/receipt-view";
import { HistoryList } from "@/components/history-list";
import { QR } from "@/components/qr";
import { getReceiptWithHistory, appUrl } from "@/lib/data";
import { maskEmail } from "@/lib/mask";

export async function VerifyResult({ id, raw }: { id: string | null; raw: string }) {
  const data = id ? await getReceiptWithHistory(id) : null;

  if (!data) {
    return (
      <div className="rounded-xl bg-surface p-6">
        <span className="grid size-12 place-items-center rounded-full bg-fill text-fg-2">
          <MagnifyingGlass weight="bold" className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl">No receipt with this ID</h1>
        <p className="mt-2 break-all text-fg-2">
          Nothing matches <span className="font-mono text-fg">{id ?? raw}</span>. Check each character. IDs look like RCV-7K2Q-91XD. If someone gave you this ID as proof of purchase, treat it with caution.
        </p>
      </div>
    );
  }

  const { receipt: r, history, intact } = data;
  const owners = new Set(history.map((h) => h.toEmail)).size;
  const transfers = history.filter((h) => h.kind === "transferred").length;

  return (
    <div>
      {intact ? (
        <div className="flex items-start gap-3 rounded-xl bg-ok-soft p-5 text-ok">
          <SealCheck weight="fill" className="size-7 shrink-0" aria-hidden />
          <div>
            <h1 className="text-2xl text-fg">Real receipt</h1>
            <p className="mt-1 text-fg-2">
              {r.source === "issued" ? `Issued by ${r.issuerName}` : `Digitized from a photo of a ${r.issuerName} receipt`}. Unchanged since it was created.{" "}
              {transfers === 0 ? "Never transferred." : `${owners} owners, ${transfers} ${transfers === 1 ? "transfer" : "transfers"}.`}
            </p>
          </div>
        </div>
      ) : (
        <div role="alert" className="flex items-start gap-3 rounded-xl bg-danger-soft p-5 text-danger">
          <SealWarning weight="fill" className="size-7 shrink-0" aria-hidden />
          <div>
            <h1 className="text-2xl">This receipt was altered</h1>
            <p className="mt-1 text-fg-2">Its items or totals no longer match the fingerprint taken when it was created. Don&rsquo;t rely on it.</p>
          </div>
        </div>
      )}

      {r.source === "scanned" && intact ? (
        <p className="mt-3 text-sm text-fg-2">
          Scanned receipts are typed up from a photo by their owner. Papers can confirm they haven&rsquo;t changed since, not that the original purchase happened.
        </p>
      ) : null}

      <div className="mt-6">
        <ReceiptView r={r} qr={<QR value={`${appUrl()}/verify/${r.id}`} size={76} />} owner={<span className="block truncate">{maskEmail(r.ownerEmail)}</span>} />
      </div>

      <section aria-labelledby="hist" className="mt-10">
        <h2 id="hist" className="text-xl">Ownership history</h2>
        <div className="mt-5">
          <HistoryList history={history} issuerName={r.issuerName} />
        </div>
      </section>

      <details className="mt-10 rounded-lg bg-surface p-4 text-sm text-fg-2">
        <summary className="cursor-pointer font-medium text-fg">Fingerprint</summary>
        <p className="mt-2 break-all font-mono text-xs">{r.hash}</p>
        <p className="mt-2">SHA-256 of the receipt&rsquo;s ID, issuer, items, totals and purchase time. Recomputed every time this page loads.</p>
      </details>
    </div>
  );
}

export function VerifySkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton h-[104px] !rounded-xl" />
      <div className="skeleton mt-6 h-[460px] !rounded-xl" />
    </div>
  );
}
