import type { Metadata } from "next";
import { Suspense } from "react";
import { PapersLockup } from "@/components/brand/papers-lockup";
import { SignInFlow } from "./signin-flow";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg safe-top">
      <header className="mx-auto flex h-16 w-full max-w-[440px] items-center px-4">
        <PapersLockup />
      </header>
      <main className="mx-auto w-full max-w-[440px] flex-1 px-4 pt-8 pb-12 sm:pt-16">
        <Suspense fallback={<div className="h-[320px]" />}>
          <SignInFlow />
        </Suspense>
      </main>
    </div>
  );
}
