"use client";
import { useRef, useState, useTransition } from "react";
import { loadMoreReceipts } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import type { ListRow } from "@/lib/data";
import { ReceiptRow } from "./receipt-row";

export function LoadMore({ tab, q, cursor: initial }: { tab: "owned" | "issued" | "past"; q: string; cursor: string }) {
  const [rows, setRows] = useState<ListRow[]>([]);
  const [cursor, setCursor] = useState<string | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const inFlight = useRef(false);

  const more = () => {
    if (inFlight.current || !cursor) return;
    inFlight.current = true;
    start(async () => {
      setError(null);
      try {
        const res = await loadMoreReceipts(tab, q, cursor);
        if (!res.ok) return setError(res.error);
        setRows((r) => [...r, ...res.rows]);
        setCursor(res.nextCursor);
      } catch {
        setError("Couldn't load more. Check your connection and try again.");
      } finally {
        inFlight.current = false;
      }
    });
  };

  return (
    <>
      {rows.length ? (
        <ul className="-mx-3">
          {rows.map((r) => <ReceiptRow key={r.id} r={r} tab={tab} />)}
        </ul>
      ) : null}
      {cursor ? (
        <div className="mt-4 flex flex-col items-center gap-2">
          <Button variant="secondary" loading={pending} onClick={more} className="min-w-40">
            Show more
          </Button>
          <p className="min-h-5 text-sm text-danger" aria-live="polite">{error ?? ""}</p>
        </div>
      ) : null}
    </>
  );
}
