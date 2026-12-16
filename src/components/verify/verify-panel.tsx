import { VerifyInline } from "@/components/landing/verify-inline";
import { QrScanSheet } from "./qr-scan-sheet";

export function VerifyPanel({ basePath = "/verify" }: { basePath?: string }) {
  return (
    <div className="rounded-xl bg-surface p-5 sm:p-6">
      <VerifyInline basePath={basePath} />
      <div className="flex items-center gap-3 pb-4 text-sm text-fg-3" aria-hidden>
        <span className="h-px flex-1 bg-line-soft" /> or <span className="h-px flex-1 bg-line-soft" />
      </div>
      <QrScanSheet basePath={basePath} />
    </div>
  );
}
