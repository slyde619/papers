"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "h-12 w-full rounded-md border border-line bg-surface px-4 text-base text-fg placeholder:text-fg-3 transition-[border-color,box-shadow] duration-150 outline-none focus:border-accent focus:ring-4 focus:ring-accent/15 aria-invalid:border-danger aria-invalid:focus:ring-danger/15 disabled:opacity-60";

type FieldProps = ComponentProps<"input"> & { label: string; hint?: ReactNode; error?: string | null; trailing?: ReactNode };

export function Field({ label, hint, error, trailing, className, id, ...rest }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const msgId = `${fid}-msg`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fid} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <input
          id={fid}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className={cn(inputClass, trailing ? "pr-12" : undefined)}
          {...rest}
        />
        {trailing ? <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div> : null}
      </div>
      <p id={msgId} className={cn("min-h-4 text-xs", error ? "text-danger" : "text-fg-2")} aria-live="polite">
        {error ?? hint ?? ""}
      </p>
    </div>
  );
}
