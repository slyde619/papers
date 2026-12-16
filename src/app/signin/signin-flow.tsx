"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { requestCode, verifyCode } from "@/lib/actions";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { safeNext } from "@/lib/safe-next";
import { cn } from "@/lib/cn";

const RESEND_AFTER = 30;

export function SignInFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [devCode, setDevCode] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const lock = useSubmitLock();
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = () => {
    if (!lock.acquire()) return;
    start(async () => {
      setError(null);
      try {
        const res = await requestCode(email);
        if (!res.ok) return setError(res.error);
        setEmail(res.email);
        setDevCode(res.devCode);
        setCode("");
        setStep("code");
        setCooldown(RESEND_AFTER);
        requestAnimationFrame(() => codeRef.current?.focus());
      } catch {
        setError("You seem to be offline. Check your connection and try again.");
      } finally {
        lock.release();
      }
    });
  };

  const submitCode = (value: string) => {
    if (!lock.acquire()) return;
    start(async () => {
      setError(null);
      try {
        const res = await verifyCode(email, value);
        if (!res.ok) {
          setError(res.error);
          setCode("");
          codeRef.current?.focus();
          return;
        }
        router.replace(next);
        router.refresh();
      } catch {
        setError("You seem to be offline. Check your connection and try again.");
      } finally {
        lock.release();
      }
    });
  };

  if (step === "email") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!pending) send();
        }}
        noValidate
      >
        <h1 className="text-[30px] leading-[36px]">Sign in or create an account</h1>
        <p className="mt-3 text-fg-2">Use the email address businesses send your receipts to. We&rsquo;ll email you a 6-digit code.</p>
        <Field
          className="mt-8"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          error={error}
          autoFocus
        />
        <Button type="submit" size="lg" className="mt-2 w-full" loading={pending} disabled={!email.trim()}>
          Send code
        </Button>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending && code.length === 6) submitCode(code);
      }}
    >
      <button
        type="button"
        onClick={() => {
          setStep("email");
          setError(null);
        }}
        className="pressable -ml-3 mb-4 inline-flex h-11 items-center gap-2 rounded-full px-3 text-[15px] text-fg-2 hover:text-fg"
      >
        <ArrowLeft weight="bold" className="size-4" aria-hidden /> Use a different email
      </button>
      <h1 className="text-[30px] leading-[36px]">Check your email</h1>
      <p className="mt-3 break-words text-fg-2">
        We sent a 6-digit code to <span className="font-medium text-fg">{email}</span>. It expires in 10 minutes.
      </p>

      {devCode ? (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-lg bg-warn-soft px-4 py-3 text-sm text-warn">
          <span>
            Demo mode, no email is sent. Your code is <span className="font-mono font-medium tracking-wider">{devCode}</span>
          </span>
          <button
            type="button"
            className="pressable h-9 shrink-0 rounded-full px-3 font-medium underline-offset-2 hover:underline"
            onClick={() => {
              setCode(devCode);
              submitCode(devCode);
            }}
          >
            Use it
          </button>
        </div>
      ) : null}

      <OtpInput
        ref={codeRef}
        value={code}
        disabled={pending}
        invalid={!!error}
        onChange={(v) => {
          setCode(v);
          if (error) setError(null);
          if (v.length === 6) submitCode(v);
        }}
      />
      <p className={cn("mt-2 min-h-5 text-sm", error ? "text-danger" : "text-fg-2")} aria-live="polite">
        {error ?? (pending ? "Checking…" : "")}
      </p>

      <Button type="submit" size="lg" className="mt-4 w-full" loading={pending} disabled={code.length !== 6}>
        Continue
      </Button>
      <button
        type="button"
        disabled={cooldown > 0 || pending}
        onClick={send}
        className="pressable mt-3 h-11 w-full rounded-full text-[15px] font-medium text-accent disabled:text-fg-3"
      >
        {cooldown > 0 ? (
          <>
            Send a new code in <span className="tnum inline-block w-[3ch] text-left">{cooldown}s</span>
          </>
        ) : (
          "Send a new code"
        )}
      </button>
    </form>
  );
}

function OtpInput({
  value,
  onChange,
  disabled,
  invalid,
  ref,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  ref: React.Ref<HTMLInputElement>;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative mt-8">
      <label htmlFor="otp" className="sr-only">
        6-digit code
      </label>
      <input
        id="otp"
        ref={ref}
        value={value}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        enterKeyHint="done"
        aria-invalid={invalid || undefined}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      <div className="grid grid-cols-6 gap-2" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => {
          const active = focused && (i === value.length || (value.length === 6 && i === 5));
          return (
            <div
              key={i}
              className={cn(
                "grid h-14 place-items-center rounded-md border bg-surface font-mono text-2xl tnum transition-[border-color,box-shadow] duration-150",
                invalid ? "border-danger" : active ? "border-accent ring-4 ring-accent/15" : "border-line",
              )}
            >
              {value[i] ?? ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}
