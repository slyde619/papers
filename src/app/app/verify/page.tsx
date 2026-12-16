import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/app/page-header";
import { VerifyPanel } from "@/components/verify/verify-panel";

export const metadata: Metadata = { title: "Verify" };

export default function AppVerifyPage() {
  return (
    <Page>
      <PageHeader title="Verify" sub="Check a receipt someone shows you before you rely on it." />
      <div className="mt-6">
        <VerifyPanel basePath="/app/verify" />
      </div>
    </Page>
  );
}
