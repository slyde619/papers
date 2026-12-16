import Link from "next/link";
import { PapersLockup } from "@/components/brand/papers-lockup";
import { buttonClass } from "@/components/ui/button";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg">
      <header className="safe-top">
        <div className="mx-auto flex h-16 max-w-[640px] items-center justify-between px-4 sm:px-6">
          <PapersLockup />
          <Link href="/welcome" className={buttonClass("primary", "sm")}>Open app</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[640px] px-4 pt-6 pb-16 sm:px-6 sm:pt-10">{children}</main>
    </div>
  );
}
