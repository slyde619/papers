import type { ReactNode } from "react";

/** Gap between words in every landing heading. */
export const STAGGER = 0.04;

/** Delay style for `.rise` / `.fade-up` elements. */
export const delay = (s: number) => ({ animationDelay: `${s.toFixed(3)}s` });

export function Word({ children, at }: { children: ReactNode; at: number }) {
  return (
    <span className="rise-mask">
      <span className="rise" style={delay(at)}>
        {children}
      </span>
    </span>
  );
}

/** Splits a plain heading into masked words that rise in sequence. */
export function RiseText({ text, at = 0 }: { text: string; at?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <Word at={at + i * STAGGER}>{word}</Word>{" "}
    </span>
  ));
}
