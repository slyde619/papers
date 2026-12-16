"use client";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { STAGE } from "./data";

export function CompareStage({ paper, papers, label }: { paper: ReactNode; papers: ReactNode; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(true);

  return (
    <div
      ref={stage}
      className={cn("relative", auto && "digitize-auto")}
      style={{ height: STAGE.height, ["--x" as string]: "50%" }}
    >
      <div aria-hidden className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--x))_0_0)]">
        {paper}
      </div>
      <div aria-hidden className="absolute inset-0 [clip-path:inset(0_0_0_var(--x))]">
        {papers}
      </div>

      <input
        type="range"
        min={0}
        max={100}
        defaultValue={50}
        aria-label={label}
        className="digitize-range absolute inset-0 z-5 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        onInput={(e) => {
          stage.current?.style.setProperty("--x", `${e.currentTarget.value}%`);
          if (auto) setAuto(false);
        }}
      />
      <div
        aria-hidden
        className="digitize-line pointer-events-none absolute inset-y-0 left-(--x) z-4 -ml-px w-0.5 bg-accent"
      >
        <span
          className="digitize-knob absolute top-1/2 left-1/2 flex size-[34px] -translate-1/2 items-center justify-center rounded-full bg-accent text-bg"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M6 4L2 8l4 4M10 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
