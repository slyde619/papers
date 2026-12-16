import type { Metadata } from "next";
import { Suspense } from "react";
import { Page, PageHeader } from "@/components/app/page-header";
import { VerifyPanel } from "@/components/verify/verify-panel";
import { requireSession } from "@/lib/data";

export const metadata: Metadata = { title: "Verify" };

export default function AppVerifyPage() {
  return (
    <Page>
      <PageHeader title="Verify" sub="Check a receipt someone shows you before you rely on it." />
      <div className="mt-6">
        <Suspense fallback={<div className="h-[320px]" aria-hidden />}>
          <Guard />
        </Suspense>
      </div>
    </Page>
  );
}

async function Guard() {
  await requireSession("/app/verify");
  return <VerifyPanel basePath="/app/verify" />;
}
