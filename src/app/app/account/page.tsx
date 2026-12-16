import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page, PageHeader } from "@/components/app/page-header";
import { getUser, requireSession } from "@/lib/data";
import { AccountForm } from "./account-form";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <Page>
      <PageHeader title="Account" />
      <Suspense fallback={<div className="mt-6 h-[420px]" aria-hidden />}>
        <Content />
      </Suspense>
    </Page>
  );
}

async function Content() {
  await requireSession("/app/account");
  const me = await getUser();
  if (!me) redirect("/signin?next=/app/account");
  return <AccountForm email={me.email} name={me.name ?? ""} businessName={me.businessName ?? ""} />;
}
