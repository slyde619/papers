import { cn } from "@/lib/cn";

export function Spinner({ className, label = "Loading" }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className={cn("relative inline-block size-4 shrink-0", className)}>
      <svg viewBox="0 0 24 24" className="size-full motion-safe:animate-[spin_700ms_steps(12)_infinite]" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="11" y="2" width="2" height="6" rx="1" fill="currentColor" opacity={0.25 + (i / 12) * 0.75} transform={`rotate(${i * 30} 12 12)`} />
        ))}
      </svg>
    </span>
  );
}
