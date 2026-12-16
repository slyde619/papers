"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Receipt, Scan, PlusCircle, SealCheck, UserCircle } from "@phosphor-icons/react";
import { PapersLockup } from "@/components/brand/papers-lockup";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/app", label: "Receipts", icon: Receipt, match: (p: string) => p === "/app" || p.startsWith("/app/r/") },
  { href: "/app/scan", label: "Scan", icon: Scan, match: (p: string) => p.startsWith("/app/scan") },
  { href: "/app/issue", label: "Issue", icon: PlusCircle, match: (p: string) => p.startsWith("/app/issue") },
  { href: "/app/verify", label: "Verify", icon: SealCheck, match: (p: string) => p.startsWith("/app/verify") },
  { href: "/app/account", label: "Account", icon: UserCircle, match: (p: string) => p.startsWith("/app/account") },
];

export function TabBar() {
  const path = usePathname();
  return (
    <>
      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-bg/90 backdrop-blur-xl safe-bottom lg:hidden"
      >
        <ul className="mx-auto grid h-[60px] max-w-[560px] grid-cols-5">
          {TABS.map((t) => {
            const on = t.match(path);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "pressable flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                    on ? "text-accent" : "text-fg-2",
                  )}
                >
                  <t.icon weight={on ? "fill" : "regular"} className="size-6" aria-hidden />
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="App" className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-line-soft bg-bg px-4 py-5 lg:flex">
        <div className="px-2">
          <PapersLockup href="/app" />
        </div>
        <ul className="mt-6 flex flex-col gap-1">
          {TABS.map((t) => {
            const on = t.match(path);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "pressable flex h-11 items-center gap-3 rounded-md px-3 text-[15px] font-medium",
                    on ? "bg-fill text-fg" : "text-fg-2 hover:bg-fill/60 hover:text-fg",
                  )}
                >
                  <t.icon weight={on ? "fill" : "regular"} className={cn("size-5", on && "text-accent")} aria-hidden />
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
