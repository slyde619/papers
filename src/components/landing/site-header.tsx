"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PapersLockup } from "@/components/brand/papers-lockup";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={cn(
        "theme-dark sticky top-0 z-40 safe-top transition-[background-color,border-color] duration-200",
        scrolled ? "border-b border-line-soft bg-bg/85 backdrop-blur-xl" : "border-b border-transparent bg-bg",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <PapersLockup />
        {/* TODO: mobile menu */}
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          <Link href="/verify" className={buttonClass("ghost", "sm", "max-sm:hidden")}>
            Check a receipt
          </Link>
          <Link href="/signin" className={buttonClass("ghost", "sm")}>
            Sign in
          </Link>
          <Link href="/welcome" className={buttonClass("primary", "sm")}>
            Open app
          </Link>
        </nav>
      </div>
    </header>
  );
}
