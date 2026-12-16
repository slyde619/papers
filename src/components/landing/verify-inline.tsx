"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { normalizeReceiptId } from "@/lib/ids";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

export function VerifyInline({ defaultValue = "", className, autoFocus, basePath = "/verify" }: { defaultValue?: string; className?: string; autoFocus?: boolean; basePath?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className={cn("w-full", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const id = normalizeReceiptId(value);
        if (!id) {
          setError("Receipt IDs look like RCV-7K2Q-91XD");
          return;
        }
        setError(null);
        start(() => router.push(`${basePath}/${id}`));
      }}
    >
      <label htmlFor="verify-id" className="sr-only">
        Receipt ID
      </label>
      <div
        className={cn(
          "flex h-14 items-center gap-2 rounded-full border bg-surface pl-5 pr-1.5 transition-[border-color,box-shadow] duration-150 focus-within:ring-4",
          error ? "border-danger focus-within:ring-danger/15" : "border-line focus-within:border-accent focus-within:ring-accent/15",
        )}
      >
        <input
          id="verify-id"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          placeholder="RCV-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          aria-invalid={error ? true : undefined}
          aria-describedby="verify-id-msg"
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-base tracking-tight text-fg outline-none placeholder:text-fg-3"
        />
        <button
          type="submit"
          disabled={pending}
          className="pressable inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-fg px-5 text-[15px] font-medium text-bg hover:opacity-90"
        >
          {pending ? <Spinner /> : null}
          Check
          {pending ? null : <ArrowRight weight="bold" className="size-4" aria-hidden />}
        </button>
      </div>
      <p id="verify-id-msg" aria-live="polite" className={cn("mt-2 min-h-5 pl-5 text-sm", error ? "text-danger" : "text-fg-2")}>
        {error ?? ""}
      </p>
    </form>
  );
}
