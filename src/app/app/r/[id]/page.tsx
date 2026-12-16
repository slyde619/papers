import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CaretLeft, WarningOctagon } from "@phosphor-icons/react/dist/ssr";
import { Page, PageHeader } from "@/components/app/page-header";
import { ReceiptView } from "@/components/receipt-view";
import { HistoryList } from "@/components/history-list";
import { QR } from "@/components/qr";
import { getReceiptWithHistory, canView, getSession, appUrl } from "@/lib/data";
import { normalizeReceiptId } from "@/lib/ids";
import { TransferSheet } from "./transfer-sheet";
import { ShareButton } from "./share-button";
import { PdfButton } from "./pdf-button";

export const metadata: Metadata = { title: "Receipt" };

type Params = Promise<{ id: string }>;

export default function ReceiptPage({ params }: { params: Params }) {
  return (
    <Page>
      <Suspense fallback={<DetailSkeleton />}>
        <Detail params={params} />
      </Suspense>
    </Page>
  );
}

const back = (
  <Link href="/app" className="pressable inline-flex h-11 items-center gap-1 rounded-full px-3 text-[15px] text-accent">
    <CaretLeft weight="bold" className="size-4" aria-hidden /> Receipts
  </Link>
);

async function Detail({ params }: { params: Params }) {
  const { id: raw } = await params;
  const id = normalizeReceiptId(raw);
  if (!id) notFound();
  const me = await getSession();
  if (!me) redirect(`/signin?next=/app/r/${id}`);
  const data = await getReceiptWithHistory(id);
  if (!data || !canView(data.receipt, data.history, { id: me.userId, email: me.email })) notFound();
  const { receipt: r, history, intact } = data;
  const isOwner = r.ownerEmail === me.email;
  const passedOn = !isOwner && history.some((h) => h.fromEmail === me.email);
  const isIssuer = r.issuerUserId === me.userId;
  const verifyUrl = `${appUrl()}/verify/${r.id}`;

  return (
    <>
      <PageHeader
        back={back}
        title={r.issuerName}
        sub={
          isOwner ? "You own this receipt" : passedOn ? "You passed this receipt on" : isIssuer ? `You issued this to ${r.ownerEmail}` : null
        }
      />

      {!intact ? (
        <div role="alert" className="mt-5 flex gap-3 rounded-lg bg-danger-soft p-4 text-danger">
          <WarningOctagon weight="fill" className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p className="text-sm">
            This receipt&rsquo;s contents don&rsquo;t match the fingerprint taken when it was issued. Treat it as altered.
          </p>
        </div>
      ) : null}

      <div className="mt-6">
        <ReceiptView
          r={r}
          qr={<QR value={verifyUrl} size={88} />}
          owner={<span className="block break-all">{isOwner ? "You" : r.ownerEmail}</span>}
        />
      </div>

      {r.note ? <p className="mt-4 rounded-lg bg-surface px-4 py-3 text-sm break-words text-fg-2">{r.note}</p> : null}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
        {isOwner || passedOn ? (
          <TransferSheet id={r.id} issuerName={r.issuerName} canTransfer={isOwner} className="col-span-2 sm:col-auto" />
        ) : null}
        <PdfButton />
        <ShareButton id={r.id} url={verifyUrl} title={`Receipt ${r.id} from ${r.issuerName}`} />
      </div>

      <section aria-labelledby="history-h" className="mt-12">
        <h2 id="history-h" className="text-xl">
          History
        </h2>
        <div className="mt-5">
          <HistoryList history={history} issuerName={r.issuerName} viewer={me.email} reveal />
        </div>
      </section>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-14" />
      <div className="skeleton h-9 w-3/5" />
      <div className="skeleton mt-3 h-5 w-2/5" />
      <div className="skeleton mt-6 h-[460px] !rounded-xl" />
    </div>
  );
}
