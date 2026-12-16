import type { Metadata } from "next";
import { Suspense } from "react";
import { Scan, Tray } from "@phosphor-icons/react/dist/ssr";
import { Page, PageHeader } from "@/components/app/page-header";
import { ReceiptsToolbar } from "@/components/app/receipts-toolbar";
import { ListSkeleton, ReceiptRow } from "@/components/app/receipt-row";
import { LoadMore } from "@/components/app/load-more";
import { LinkButton } from "@/components/ui/button";
import { listReceipts, type Tab, getSession } from "@/lib/data";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Receipts" };

type SP = Promise<{ tab?: string; q?: string }>;

export default function ReceiptsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Page>
      <PageHeader title="Receipts" />
      <div className="mt-5">
        <Suspense fallback={<div className="h-[108px]" />}>
          <ReceiptsToolbar />
        </Suspense>
      </div>
      <div className="mt-4">
        <Suspense fallback={<ListSkeleton />}>
          <ReceiptList searchParams={searchParams} />
        </Suspense>
      </div>
    </Page>
  );
}

async function ReceiptList({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await getSession();
  if (!me) redirect("/signin?next=/app");
  const tab: Tab = sp.tab === "issued" || sp.tab === "past" ? sp.tab : "owned";
  const q = (sp.q ?? "").slice(0, 100);
  const { rows, nextCursor } = await listReceipts({ tab, email: me.email, userId: me.userId, q });

  if (rows.length === 0) return <Empty key={`${tab}:${q}`} tab={tab} q={q} email={me.email} />;
  return (
    <>
      <ul className="-mx-3">
        {rows.map((r) => <ReceiptRow key={r.id} r={r} tab={tab} />)}
      </ul>
      {nextCursor ? <LoadMore key={`${tab}:${q}`} tab={tab} q={q} cursor={nextCursor} /> : null}
    </>
  );
}

function Empty({ tab, q, email }: { tab: Tab; q: string; email: string }) {
  if (q) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium">No receipts match &ldquo;{q}&rdquo;</p>
        <p className="mt-1 text-sm text-fg-2">Try a store name, an item, or the full receipt ID.</p>
      </div>
    );
  }
  const copy = {
    owned: {
      title: "No receipts yet",
      body: (
        <>
          When a business issues a receipt to <span className="break-all text-fg">{email}</span>, it shows up here. You can also scan a paper one.
        </>
      ),
      cta: <LinkButton href="/app/scan" icon={<Scan weight="bold" className="size-5" aria-hidden />}>Scan a receipt</LinkButton>,
    },
    issued: {
      title: "You haven't issued any receipts",
      body: <>Receipts you send to customers as a business appear here, even after they change owners.</>,
      cta: <LinkButton href="/app/issue" variant="secondary">Issue a receipt</LinkButton>,
    },
    past: {
      title: "Nothing passed on yet",
      body: <>Receipts you transfer to someone else move here. You keep read-only access and the history.</>,
      cta: null,
    },
  }[tab];
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-fill text-fg-2">
        <Tray weight="bold" className="size-6" aria-hidden />
      </span>
      <p className="mt-4 text-lg font-medium">{copy.title}</p>
      <p className="mt-1.5 max-w-[340px] text-fg-2">{copy.body}</p>
      {copy.cta ? <div className="mt-6">{copy.cta}</div> : null}
    </div>
  );
}
