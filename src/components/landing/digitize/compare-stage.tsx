import type { ReactNode } from "react";
import { STAGE } from "./data";

/**
 * A one-shot demo, not a control: a scan line crosses the paper invoice and
 * leaves the Papers receipt behind. Plays once when the section is reached
 * (wrapped in RevealOnView, which holds it paused until then).
 */
export function CompareStage({ paper, papers, label }: { paper: ReactNode; papers: ReactNode; label: string }) {
  return (
    <div role="img" aria-label={label} className="digitize-sweep relative" style={{ height: STAGE.height }}>
      <div aria-hidden className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--x))_0_0)]">
        {paper}
      </div>
      <div aria-hidden className="absolute inset-0 [clip-path:inset(0_0_0_var(--x))]">
        {papers}
      </div>
      <div
        aria-hidden
        className="digitize-line pointer-events-none absolute inset-y-0 left-(--x) z-4 -ml-px w-0.5 bg-accent shadow-[0_0_24px_var(--accent)]"
      />
    </div>
  );
}
