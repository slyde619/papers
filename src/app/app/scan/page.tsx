import type { Metadata } from "next";
import { Suspense } from "react";
import { Page, PageHeader } from "@/components/app/page-header";
import { requireSession } from "@/lib/data";
import { Scanner } from "./scanner";

export const metadata: Metadata = { title: "Scan a receipt" };

export default function ScanPage() {
  return (
    <Page>
      <PageHeader title="Scan a receipt" sub="Photograph a paper receipt. Papers reads it, you check it, and it's saved with its own ID and QR code." />
      <Suspense fallback={<div className="mt-6 h-[320px]" aria-hidden />}>
        <Guard />
      </Suspense>
    </Page>
  );
}

async function Guard() {
  await requireSession("/app/scan");
  return <Scanner />;
}
