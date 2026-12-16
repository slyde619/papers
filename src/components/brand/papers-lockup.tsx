import Link from "next/link";
import { PapersMark } from "./papers-mark";

const FONT_PX = 22;
const CAP_PX = FONT_PX * 0.718;
const MARK_PX = CAP_PX * 1.18;
const DROP_PX = (MARK_PX - CAP_PX) / 2;

export function PapersLockup({ href = "/" }: { href?: string | null }) {
  const content = (
    <span
      className="inline-flex items-baseline gap-1.5"
      style={{ ["--drop" as string]: `${DROP_PX}px` }}
    >
      <PapersMark
        size={MARK_PX}
        tight
        className="shrink-0 translate-y-(--drop)"
      />
      Papers
    </span>
  );
  const cls =
    "inline-flex h-11 items-center font-sans text-[22px] leading-none font-medium tracking-[-0.02em]";
  if (href === null) return <span className={cls}>{content}</span>;
  return (
    <Link
      href={href}
      aria-label="Papers home"
      className={`pressable rounded-md ${cls}`}
    >
      {content}
    </Link>
  );
}
