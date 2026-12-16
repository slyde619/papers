"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowsLeftRight, Receipt, SealCheck, type Icon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { safeNext } from "@/lib/safe-next";
import { cn } from "@/lib/cn";
import { Splash } from "./splash";

type Step = { art: string; label: string; icon: Icon; title: string; body: string };

const STEPS: Step[] = [
  {
    art: "cards",
    label: "Receipts",
    icon: Receipt,
    title: "Every receipt, in one place",
    body: "Shops send receipts to your email. Holding an old paper one? Snap a photo and keep it here.",
  },
  {
    art: "crate",
    label: "Transfer",
    icon: ArrowsLeftRight,
    title: "Sold it? Pass the receipt on",
    body: "Send a receipt to the buyer's email. Every owner stays on the record, in order.",
  },
  {
    art: "lock",
    label: "Verify",
    icon: SealCheck,
    title: "Know a receipt is real",
    body: "Scan the QR code or type the ID to see who issued it and whether anything changed.",
  },
];

const LAST = STEPS.length - 1;

export function Onboarding() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const signin = `/signin?next=${encodeURIComponent(next)}`;
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; x0: number; y0: number; lastX: number; lastT: number; v: number; axis: "x" | "y" | null } | null>(null);

  const finish = useCallback(() => router.push(signin), [router, signin]);
  const forward = useCallback(() => (index === LAST ? finish() : setIndex(index + 1)), [index, finish]);
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    router.prefetch(signin);
  }, [router, signin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(LAST, i + 1));
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    gesture.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lastX: e.clientX, lastT: e.timeStamp, v: 0, axis: null };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (!g.axis) {
      if (Math.hypot(dx, dy) < 6) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (g.axis === "x") e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (g.axis !== "x") return;
    const dt = Math.max(1, e.timeStamp - g.lastT);
    g.v = 0.8 * ((e.clientX - g.lastX) / dt) + 0.2 * g.v;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    const pastEdge = (index === 0 && dx > 0) || (index === LAST && dx < 0);
    setDrag(pastEdge ? dx * 0.3 : dx);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    const dx = drag ?? 0;
    setDrag(null);
    if (g.axis !== "x") return;
    const width = stage.current?.clientWidth ?? 360;
    const flick = Math.abs(dx) > 40 && Math.abs(g.v) > 0.45;
    if (dx < -width * 0.25 || (flick && dx < 0)) setIndex((i) => Math.min(LAST, i + 1));
    else if (dx > width * 0.25 || (flick && dx > 0)) back();
  };

  const step = STEPS[index];
  const TagIcon = step.icon;

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-bg safe-top">
      <Splash />

      <header className="mx-auto flex h-14 w-full max-w-[480px] items-center justify-end px-4">
        <button
          onClick={finish}
          className="pressable relative h-8 rounded-full bg-surface px-3.5 text-[13px] font-medium text-fg-2 shadow-[var(--shadow-card)] before:absolute before:-inset-2 hover:text-fg"
        >
          Skip
        </button>
      </header>

      <div className="intro-in mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col">
        <div
          ref={stage}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative min-h-0 flex-1 touch-pan-y overflow-hidden select-none"
          aria-roledescription="carousel"
          aria-label="How Papers works"
        >
          <span aria-hidden className="absolute top-1/2 left-0 flex w-[calc(50%-min(39vw,150px)-12px)] items-center">
            <span className="h-px flex-1 bg-line" />
            <span className="size-[5px] rounded-full bg-fg" />
          </span>
          <span aria-hidden className="absolute top-1/2 right-0 flex w-[calc(50%-min(39vw,150px)-12px)] items-center">
            <span className="size-[5px] rounded-full bg-fg" />
            <span className="h-px flex-1 bg-line" />
          </span>

          <div
            className="intro-track flex h-full"
            style={{
              transform: `translate3d(calc(${-index * 100}% + ${drag ?? 0}px), 0, 0)`,
              transition: drag === null ? "transform 520ms var(--ease-out)" : "none",
            }}
          >
            {STEPS.map((s, i) => (
              <div key={s.art} aria-hidden={i !== index} className="grid h-full w-full shrink-0 place-items-center">
                <picture className="contents">
                  <source srcSet={`/onboarding/${s.art}-dark.svg`} media="(prefers-color-scheme: dark)" />
                  <img src={`/onboarding/${s.art}-light.svg`} alt="" width={240} height={240} draggable={false} className="h-auto max-h-full w-[min(78vw,300px)] object-contain" />
                </picture>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6">
          <div aria-live="polite" className="min-h-[176px]">
            <span
              key={`l${index}`}
              className="seq-in inline-flex h-7 items-center gap-1.5 rounded-md bg-surface px-2 text-[11px] font-medium tracking-[0.08em] text-fg-2 uppercase shadow-[var(--shadow-card)]"
            >
              <TagIcon weight="bold" className="size-3.5" aria-hidden />
              {step.label}
            </span>
            <h1 key={`t${index}`} className="seq-in mt-4 text-[30px] leading-[36px] tracking-[-0.02em] [animation-delay:30ms]">
              {step.title}
            </h1>
            <p key={`b${index}`} className="seq-in mt-3 text-base text-fg-2 [animation-delay:60ms]">
              {step.body}
            </p>
          </div>

          <ol className="-ml-1 flex items-center" aria-label={`Step ${index + 1} of ${STEPS.length}`}>
            {STEPS.map((s, i) => (
              <li key={s.art}>
                <button
                  onClick={() => setIndex(i)}
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  aria-current={i === index ? "step" : undefined}
                  className="grid h-8 place-items-center px-1"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out)]",
                      i === index ? "w-5 bg-fg" : "w-1.5 bg-line",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="intro-in mx-auto w-full max-w-[480px] px-6 pt-5 pb-[calc(env(safe-area-inset-bottom,0px)+24px)]">
        <Button size="lg" onClick={forward} className="h-14 w-full text-[17px]">
          {index === LAST ? "Get started" : "Continue"}
        </Button>
      </div>
    </main>
  );
}
