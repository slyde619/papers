"use client";
import { useLinkStatus } from "next/link";
import { cn } from "@/lib/cn";

export function LinkPending({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-150",
        pending ? "animate-[skeleton_1.4s_ease-in-out_infinite] opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
