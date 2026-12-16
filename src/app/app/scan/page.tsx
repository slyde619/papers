import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/app/page-header";
import { Scanner } from "./scanner";

export const metadata: Metadata = { title: "Scan a receipt" };

export default function ScanPage() {
  return (
    <Page>
      <PageHeader title="Scan a receipt" sub="Photograph a paper receipt. Papers reads it, you check it, and it's saved with its own ID and QR code." />
      <Scanner />
    </Page>
  );
}
