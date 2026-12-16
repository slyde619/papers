"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { Storefront } from "@phosphor-icons/react";
import { updateProfile } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function BusinessSetup() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const lock = useSubmitLock();
  return (
    <form
      className="mt-6 rounded-xl bg-surface p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return setError("Enter your business name");
        if (!lock.acquire()) return;
        start(async () => {
          try {
            const res = await updateProfile({ businessName: name });
            if (!res.ok) return setError(res.error);
            router.refresh();
          } catch {
            setError("Couldn't save. Check your connection and try again.");
          } finally {
            lock.release();
          }
        });
      }}
    >
      <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent">
        <Storefront weight="bold" className="size-5" aria-hidden />
      </span>
      <h2 className="mt-4 text-xl">Set up your business</h2>
      <p className="mt-1.5 text-fg-2">This name appears on every receipt you issue, and on the public verification page.</p>
      <Field
        className="mt-6"
        label="Business name"
        value={name}
        maxLength={120}
        autoComplete="organization"
        placeholder="Lekki Gadget Hub"
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError(null);
        }}
        error={error}
      />
      <Button type="submit" size="lg" className="mt-1 w-full sm:w-auto" loading={pending}>
        Continue
      </Button>
    </form>
  );
}
