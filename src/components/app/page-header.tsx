import type { ReactNode } from "react";

export function PageHeader({ title, back, actions, sub }: { title: ReactNode; back?: ReactNode; actions?: ReactNode; sub?: ReactNode }) {
  return (
    <header className="safe-top">
      <div className="flex h-14 items-center justify-between gap-2">
        <div className="-ml-3 flex min-w-0 items-center">{back}</div>
        <div className="flex items-center gap-1">{actions}</div>
      </div>
      <h1 className="text-[30px] leading-[36px] font-medium tracking-[-0.015em] break-words">{title}</h1>
      {sub ? <div className="mt-1.5 text-fg-2 [overflow-wrap:anywhere]">{sub}</div> : null}
    </header>
  );
}

export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <main className={`mx-auto w-full px-4 sm:px-6 ${wide ? "max-w-[880px]" : "max-w-[640px]"}`}>{children}</main>;
}
