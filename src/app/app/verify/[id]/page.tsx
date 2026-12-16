import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { Page } from "@/components/app/page-header";
import { VerifyResult, VerifySkeleton } from "@/components/verify/verify-result";
import { normalizeReceiptId } from "@/lib/ids";
import { requireSession } from "@/lib/data";

export const metadata: Metadata = { title: "Verify" };
type Params = Promise<{ id: string }>;

export default function AppVerifyIdPage({ params }: { params: Params }) {
  return (
    <Page>
      <div className="flex h-14 items-center safe-top">
        <Link href="/app/verify" className="pressable -ml-3 inline-flex h-11 items-center gap-1 rounded-full px-3 text-[15px] text-accent">
          <CaretLeft weight="bold" className="size-4" aria-hidden /> Verify
        </Link>
      </div>
      <div className="mt-2">
        <Suspense fallback={<VerifySkeleton />}>
          <Result params={params} />
        </Suspense>
      </div>
    </Page>
  );
}

async function Result({ params }: { params: Params }) {
  const { id } = await params;
  const raw = decodeURIComponent(id).slice(0, 64);
  await requireSession(`/app/verify/${raw}`);
  return <VerifyResult id={normalizeReceiptId(raw)} raw={raw} />;
}
