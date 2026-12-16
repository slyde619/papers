"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/spinner";
import { LinkPending } from "./link-pending";

const TABS = [
  { id: "owned", label: "Mine" },
  { id: "issued", label: "Issued" },
  { id: "past", label: "Passed on" },
] as const;

export function ReceiptsToolbar() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const tab = params.get("tab") ?? "owned";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const current = params.get("q") ?? "";
      if (current === q.trim()) return;
      const sp = new URLSearchParams(params);
      if (q.trim()) sp.set("q", q.trim());
      else sp.delete("q");
      start(() => router.replace(`${path}?${sp}`, { scroll: false }));
    }, 250);
    return () => clearTimeout(timer.current);
  }, [q, params, path, router]);

  const href = (id: string) => {
    const sp = new URLSearchParams(params);
    if (id === "owned") sp.delete("tab");
    else sp.set("tab", id);
    const s = sp.toString();
    return s ? `${path}?${s}` : path;
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <label htmlFor="receipt-search" className="sr-only">
          Search receipts
        </label>
        <MagnifyingGlass weight="bold" className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-fg-3" aria-hidden />
        <input
          id="receipt-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQ("");
          }}
          placeholder="Store, item, email or receipt ID"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          className="h-12 w-full rounded-full border border-transparent bg-fill pr-12 pl-11 text-base text-fg outline-none placeholder:text-fg-3 focus:border-accent focus:bg-surface focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute inset-y-0 right-1 flex items-center">
          {pending ? (
            <span className="grid size-11 place-items-center text-fg-3"><Spinner /></span>
          ) : q ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ("")}
              className="pressable grid size-11 place-items-center rounded-full text-fg-2 hover:text-fg"
            >
              <X weight="bold" className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
      <div role="tablist" aria-label="Filter receipts" className="grid grid-cols-3 rounded-full bg-fill p-1">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={href(t.id)}
            role="tab"
            aria-selected={tab === t.id}
            replace
            scroll={false}
            className={cn(
              "pressable relative isolate flex h-10 items-center justify-center rounded-full text-sm font-medium",
              tab === t.id ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-fg-2 hover:text-fg",
            )}
          >
            <LinkPending className="rounded-full bg-surface" />
            {t.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
