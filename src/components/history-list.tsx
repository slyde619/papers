import { ArrowsLeftRight, Camera, Storefront } from "@phosphor-icons/react/dist/ssr";
import type { Transfer } from "@/lib/types";
import { maskEmail } from "@/lib/mask";
import { cn } from "@/lib/cn";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export function HistoryList({ history, issuerName, viewer, reveal }: { history: Transfer[]; issuerName: string; viewer?: string; reveal?: boolean }) {
  const who = (email: string) => (email === viewer ? "you" : reveal ? email : maskEmail(email));
  return (
    <ol className="relative flex flex-col gap-5">
      <span aria-hidden className="absolute top-4 bottom-4 left-4 w-px bg-line" />
      {history.map((h, i) => {
        const Icon = h.kind === "issued" ? Storefront : h.kind === "scanned" ? Camera : ArrowsLeftRight;
        const latest = i === history.length - 1;
        return (
          <li key={h.id} className="relative flex items-start gap-3">
            <span
              className={cn(
                "relative grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-bg",
                latest ? "bg-accent-fill text-accent-fg" : "bg-fill text-fg-2",
              )}
            >
              <Icon weight="bold" className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 pt-1 text-[15px]">
              <p className="[overflow-wrap:anywhere]">
                {h.kind === "issued" ? (
                  <>
                    {issuerName} issued it to <span className="font-medium">{who(h.toEmail)}</span>
                  </>
                ) : h.kind === "scanned" ? (
                  <>
                    Digitized from a photo by <span className="font-medium">{who(h.toEmail)}</span>
                  </>
                ) : (
                  <>
                    <span className="font-medium">{who(h.fromEmail ?? "")}</span> transferred it to <span className="font-medium">{who(h.toEmail)}</span>
                  </>
                )}
              </p>
              <p className="mt-0.5 text-sm text-fg-2 tnum">{fmt.format(h.createdAt)}</p>
              {h.note ? <p className="mt-1.5 rounded-md bg-fill px-3 py-2 text-sm break-words text-fg-2">{h.note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
