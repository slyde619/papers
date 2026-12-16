import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { PublicShell } from "@/components/verify/public-shell";
import { VerifyResult, VerifySkeleton } from "@/components/verify/verify-result";
import { normalizeReceiptId } from "@/lib/ids";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return { title: `Check ${normalizeReceiptId(id) ?? "receipt"}`, robots: { index: false } };
}

export default function VerifyIdPage({ params }: { params: Params }) {
  return (
    <PublicShell>
      <Link href="/verify" className="pressable -ml-3 mb-4 inline-flex h-11 items-center gap-1 rounded-full px-3 text-[15px] text-accent">
        <CaretLeft weight="bold" className="size-4" aria-hidden /> Check another
      </Link>
      <Suspense fallback={<VerifySkeleton />}>
        <Result params={params} />
      </Suspense>
    </PublicShell>
  );
}

async function Result({ params }: { params: Params }) {
  const { id } = await params;
  const raw = decodeURIComponent(id).slice(0, 64);
  return <VerifyResult id={normalizeReceiptId(raw)} raw={raw} />;
}
