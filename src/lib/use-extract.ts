"use client";
import { useCallback, useRef, useState } from "react";
import type { Extracted } from "@/lib/extract-schema";

type ExtractError = Error & { isReceipt?: boolean };

async function readError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  return data?.error ?? "Papers couldn't read that photo. Try again, or retake it in better light.";
}

export function useExtract({ onFinish }: { onFinish?: (e: { object: Extracted | undefined }) => void }) {
  const [object, setObject] = useState<Partial<Extracted> | undefined>();
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<ExtractError | undefined>();
  const stopped = useRef(false);

  const stop = useCallback(() => {
    stopped.current = true;
    setLoading(false);
  }, []);

  const clear = useCallback(() => {
    stopped.current = true;
    setLoading(false);
    setObject(undefined);
    setError(undefined);
  }, []);

  const submit = useCallback(
    async (input: { image: string }) => {
      stopped.current = false;
      setObject(undefined);
      setError(undefined);
      setLoading(true);
      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (!res.ok) {
          const message = await readError(res);
          throw new Error(JSON.stringify({ error: message }));
        }
        const data = (await res.json()) as { object: Extracted };
        if (stopped.current) return;
        setObject(data.object);
        onFinish?.({ object: data.object });
      } catch (err) {
        if (stopped.current) return;
        setError(err instanceof Error ? err : new Error(JSON.stringify({ error: "The connection dropped while reading the receipt. Try again." })));
      } finally {
        if (!stopped.current) setLoading(false);
      }
    },
    [onFinish],
  );

  return { object, submit, isLoading, error, stop, clear };
}
