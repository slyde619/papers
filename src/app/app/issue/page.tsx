import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page, PageHeader } from "@/components/app/page-header";
import { getUser } from "@/lib/data";
import { IssueForm } from "./issue-form";
import { BusinessSetup } from "./business-setup";

export const metadata: Metadata = { title: "Issue a receipt" };

export default function IssuePage() {
  return (
    <Page>
      <PageHeader title="Issue a receipt" />
      <Suspense fallback={<div className="mt-6 h-[560px]" aria-hidden />}>
        <IssueContent />
      </Suspense>
    </Page>
  );
}

async function IssueContent() {
  const me = await getUser();
  if (!me) redirect("/signin?next=/app/issue");
  if (!me.businessName) return <BusinessSetup />;
  return <IssueForm businessName={me.businessName} />;
}
