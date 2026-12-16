"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowsLeftRight, CheckCircle } from "@phosphor-icons/react";
import { transferReceipt } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { emailSchema } from "@/lib/validation";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { cn } from "@/lib/cn";

type Step = "form" | "confirm" | "done";

export function TransferSheet({
  id,
  issuerName,
  canTransfer,
  className,
}: {
  id: string;
  issuerName: string;
  canTransfer: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const lock = useSubmitLock();

  const reset = () => {
    setStep("form");
    setEmail("");
    setNote("");
    setError(null);
  };

  const close = (o: boolean) => {
    if (pending) return;
    setOpen(o);
    if (!o) {
      if (step === "done") router.refresh();
      setTimeout(reset, 300);
    }
  };

  const confirm = () => {
    if (!lock.acquire()) return;
    start(async () => {
      setError(null);
      try {
        const res = await transferReceipt(id, email, note);
        if (!res.ok) {
          setError(res.error);
          if (res.field === "email") setStep("form");
          return;
        }
        setStep("done");
      } catch {
        setError("The transfer didn't go through. You still own this receipt. Check your connection and try again.");
      } finally {
        lock.release();
      }
    });
  };

  return (
    <>
      {canTransfer ? (
        <Button size="md" onClick={() => setOpen(true)} className={className} icon={<ArrowsLeftRight weight="bold" className="size-5" aria-hidden />}>
          Transfer
        </Button>
      ) : null}
      <Sheet
        open={open}
        onOpenChange={close}
        dismissible={!pending}
        title={step === "done" ? "Transferred" : step === "confirm" ? "Confirm transfer" : "Transfer receipt"}
        description={
          step === "form"
            ? "The new owner gets it by email. You'll keep read-only access and the history."
            : step === "confirm"
              ? null
              : null
        }
      >
        {step === "form" ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = emailSchema.safeParse(email);
              if (!parsed.success) return setError("Enter a valid email address");
              setEmail(parsed.data);
              setError(null);
              setStep("confirm");
            }}
          >
            <Field
              label="New owner's email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="buyer@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              error={error}
            />
            <div className="mt-1 flex flex-col gap-1.5">
              <label htmlFor="transfer-note" className="text-sm font-medium">
                Note <span className="font-normal text-fg-2">(optional)</span>
              </label>
              <input
                id="transfer-note"
                value={note}
                maxLength={200}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Sold with the phone"
                className={inputClass}
              />
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={!email.trim()}>
              Review
            </Button>
          </form>
        ) : step === "confirm" ? (
          <div>
            <dl className="divide-y divide-line-soft rounded-lg bg-surface-2 px-4 text-[15px] ring-1 ring-line-soft">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-fg-2">Receipt</dt>
                <dd className="min-w-0 text-right">
                  <span className="block truncate">{issuerName}</span>
                  <span className="font-mono text-sm text-fg-2">{id}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="shrink-0 text-fg-2">New owner</dt>
                <dd className="min-w-0 text-right font-medium break-all">{email}</dd>
              </div>
              {note ? (
                <div className="flex justify-between gap-4 py-3">
                  <dt className="shrink-0 text-fg-2">Note</dt>
                  <dd className="min-w-0 text-right break-words">{note}</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-4 text-sm text-fg-2">You can&rsquo;t undo this. Only the new owner can transfer it after this.</p>
            <p className={cn("mt-2 min-h-5 text-sm text-danger")} aria-live="polite">
              {error ?? ""}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Button variant="secondary" size="lg" onClick={() => setStep("form")} disabled={pending}>
                Back
              </Button>
              <Button size="lg" onClick={confirm} loading={pending}>
                Transfer
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center py-4 text-center">
            <CheckCircle weight="fill" className="size-14 text-ok" aria-hidden />
            <p className="mt-3 text-lg font-medium break-all">Now owned by {email}</p>
            <p className="mt-1 text-fg-2">We emailed them a link to it.</p>
            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => close(false)}
            >
              Done
            </Button>
          </div>
        )}
      </Sheet>
    </>
  );
}
