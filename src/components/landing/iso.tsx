import { cn } from "@/lib/cn";

/** Isometric drawing with light/dark colour sets. `inverse` is for surfaces that flip theme (bg-fg sections). */
export function Iso({ name, className, inverse = false }: { name: string; className?: string; inverse?: boolean }) {
  const [base, dark] = inverse ? ["dark", "light"] : ["light", "dark"];
  return (
    <picture className="contents">
      <source srcSet={`/landing/${name}-${dark}.svg`} media="(prefers-color-scheme: dark)" />
      <img src={`/landing/${name}-${base}.svg`} alt="" width={240} height={240} loading="lazy" draggable={false} className={cn("h-auto select-none", className)} />
    </picture>
  );
}

/** The onboarding's signature: hairlines from each edge stopping short of the drawing, ending in a dot. */
export function EdgeLines({ reach, className }: { reach: string; className?: string }) {
  const side = "absolute top-1/2 flex items-center";
  return (
    <span aria-hidden className={className}>
      <span className={cn(side, "left-0")} style={{ width: reach }}>
        <span className="h-px flex-1 bg-current opacity-20" />
        <span className="size-[5px] rounded-full bg-current" />
      </span>
      <span className={cn(side, "right-0")} style={{ width: reach }}>
        <span className="size-[5px] rounded-full bg-current" />
        <span className="h-px flex-1 bg-current opacity-20" />
      </span>
    </span>
  );
}
