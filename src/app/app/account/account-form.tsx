"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useSubmitLock } from "@/lib/use-submit-lock";
import { SignOut } from "@phosphor-icons/react";
import { toast } from "sonner";
import { signOut, updateProfile } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function AccountForm(props: { email: string; name: string; businessName: string }) {
  const router = useRouter();
  const [name, setName] = useState(props.name);
  const [biz, setBiz] = useState(props.businessName);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const lock = useSubmitLock();
  const [leaving, startLeave] = useTransition();
  const dirty = name !== props.name || biz !== props.businessName;

  return (
    <div className="mt-6 flex flex-col gap-8">
      <div className="rounded-xl bg-surface p-5">
        <p className="text-sm text-fg-2">Signed in as</p>
        <p className="mt-0.5 text-lg font-medium break-all">{props.email}</p>
        <p className="mt-2 text-sm text-fg-2">Receipts issued or transferred to this address land in your Receipts list.</p>
      </div>

      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!lock.acquire()) return;
          startSave(async () => {
            setError(null);
            try {
              const res = await updateProfile({ name, businessName: biz });
              if (!res.ok) return setError(res.error);
              toast.success("Saved");
              router.refresh();
            } catch {
              setError("Couldn't save. Check your connection and try again.");
            } finally {
              lock.release();
            }
          });
        }}
      >
        <Field label="Your name" value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        <Field
          label="Business name"
          value={biz}
          maxLength={120}
          autoComplete="organization"
          onChange={(e) => setBiz(e.target.value)}
          hint="Needed to issue receipts. Shown on every receipt you issue."
          error={error}
        />
        <Button type="submit" size="lg" loading={saving} disabled={!dirty} className="mt-1 w-full sm:w-auto sm:self-start">
          Save changes
        </Button>
      </form>

      <Button
        variant="secondary"
        size="lg"
        loading={leaving}
        className="w-full sm:w-auto sm:self-start"
        icon={<SignOut weight="bold" className="size-5" aria-hidden />}
        onClick={() =>
          startLeave(async () => {
            await signOut();
            router.replace("/signin");
            router.refresh();
          })
        }
      >
        Sign out
      </Button>
    </div>
  );
}
