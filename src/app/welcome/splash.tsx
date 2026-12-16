const LINES = [
  [8.4, 16.8, 33.64], [11.55, 16.8, 39.89], [14.7, 16.8, 42.69],
  [17.85, 16.8, 24.2], [17.85, 32.52, 44.29], [21, 16.8, 24.2], [21, 36.6, 45.07],
  [24.15, 16.8, 24.2], [24.15, 36.87, 45.16], [27.3, 16.8, 24.2], [27.3, 34.72, 44.57],
  [30.45, 16.8, 43.22], [33.6, 16.8, 40.81], [36.75, 16.8, 36.19],
  [39.9, 16.8, 24.2], [43.05, 16.8, 24.2], [46.2, 16.8, 24.2], [49.35, 16.8, 24.2], [52.5, 16.8, 24.2],
] as const;

const rows = [...new Set(LINES.map(([y]) => y))];

export function Splash() {
  return (
    <div aria-hidden className="splash pointer-events-none fixed inset-0 z-50 grid place-items-center bg-bg">
      <div className="flex flex-col items-center">
        <svg width={88} height={88} viewBox="0 0 64 64" className="text-fg">
          {LINES.map(([y, x1, x2]) => (
            <path
              key={`${y}-${x1}`}
              d={`M${x1} ${y}H${x2}`}
              pathLength={1}
              className="splash-line"
              style={{ animationDelay: `${120 + rows.indexOf(y) * 34}ms` }}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
            />
          ))}
        </svg>
        <span className="splash-word mt-2 text-[22px] font-medium tracking-[-0.02em]">Papers</span>
      </div>
    </div>
  );
}
