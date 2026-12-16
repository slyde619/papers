import type { Metadata } from "next";
import { PublicShell } from "@/components/verify/public-shell";
import { VerifyPanel } from "@/components/verify/verify-panel";

export const metadata: Metadata = { title: "Check a receipt", description: "Check any Papers receipt by its ID or QR code." };

export default function VerifyPage() {
  return (
    <PublicShell>
      <h1 className="text-[30px] leading-[36px]">Check a receipt</h1>
      <p className="mt-3 mb-6 text-fg-2">Type the receipt ID or scan its QR code. You&rsquo;ll see who issued it, whether it changed, and its ownership history. No account needed.</p>
      <VerifyPanel />
    </PublicShell>
  );
}
