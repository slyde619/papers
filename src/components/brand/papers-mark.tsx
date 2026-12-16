
const FINE =
  "M16.8 8.4H33.64 M16.8 11.55H39.89 M16.8 14.7H42.69 M16.8 17.85H24.2 M32.52 17.85H44.29 M16.8 21H24.2 M36.6 21H45.07 M16.8 24.15H24.2 M36.87 24.15H45.16 M16.8 27.3H24.2 M34.72 27.3H44.57 M16.8 30.45H43.22 M16.8 33.6H40.81 M16.8 36.75H36.19 M16.8 39.9H24.2 M16.8 43.05H24.2 M16.8 46.2H24.2 M16.8 49.35H24.2 M16.8 52.5H24.2";

const SMALL =
  "M17.5 9.5H36.04 M17.5 14.5H41.86 M17.5 19.5H24 M37.37 19.5H44.09 M17.5 24.5H24 M38.31 24.5H44.42 M17.5 29.5H43.02 M17.5 34.5H39.13 M17.5 39.5H23.5 M17.5 44.5H23.5 M17.5 49.5H23.5 M17.5 54.5H23.5";

export function PapersMark({
  size = 32,
  className,
  tight = false,
}: {
  size?: number;
  className?: string;
  tight?: boolean;
}) {
  if (tight) {
    return (
      <svg width={size * (31.5 / 48.5)} height={size} viewBox="15.75 7.75 31.5 48.5" aria-hidden className={className ?? "shrink-0"}>
        <path d={SMALL} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" />
      </svg>
    );
  }
  const small = size < 40;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className ?? "shrink-0"}>
      <path
        d={small ? SMALL : FINE}
        fill="none"
        stroke="currentColor"
        strokeWidth={small ? 3 : 1.7}
        strokeLinecap="round"
      />
    </svg>
  );
}
