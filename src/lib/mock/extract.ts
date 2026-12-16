"use client";
import { useCallback, useRef, useState } from "react";
import type { Extracted } from "@/lib/extract-schema";

const RESULT: Extracted = {
  isReceipt: true,
  merchant: "Iya Basira Kitchen",
  purchasedAt: "2026-09-21T13:40",
  currency: "NGN",
  items: [
    { name: "Jollof rice with chicken", qty: 2, unitPrice: 3000 },
    { name: "Dodo, extra portion", qty: 1, unitPrice: 850 },
    { name: "Zobo, 50cl", qty: 2, unitPrice: 500 },
  ],
  tax: null,
  total: 7850,
  unreadable: ["The time was partly faded."],
};

export function useMockExtract({ onFinish }: { onFinish?: (e: { object: Extracted | undefined }) => void }) {
  const [object, setObject] = useState<Partial<Extracted> | undefined>();
  const [isLoading, setLoading] = useState(false);
  const timers = useRef<number[]>([]);

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setLoading(false);
  }, []);

  const clear = useCallback(() => {
    stop();
    setObject(undefined);
  }, [stop]);

  const submit = useCallback(
    (input: { image: string }) => {
      void input;
      stop();
      setLoading(true);
      const steps: Partial<Extracted>[] = [
        { isReceipt: true, merchant: RESULT.merchant },
        { purchasedAt: RESULT.purchasedAt, currency: RESULT.currency },
        ...RESULT.items.map((_, i) => ({ items: RESULT.items.slice(0, i + 1) })),
        { tax: RESULT.tax, total: RESULT.total, unreadable: RESULT.unreadable },
      ];
      let acc: Partial<Extracted> = {};
      steps.forEach((s, i) => {
        timers.current.push(
          window.setTimeout(() => {
            acc = { ...acc, ...s };
            setObject(acc);
            if (i === steps.length - 1) {
              setLoading(false);
              onFinish?.({ object: RESULT });
            }
          }, 700 + i * 450),
        );
      });
    },
    [onFinish, stop],
  );

  return { object, submit, isLoading, error: undefined as Error | undefined, stop, clear };
}
