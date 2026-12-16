import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "./onboarding";

export const metadata: Metadata = { title: "Welcome" };

export default function WelcomePage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-bg" />}>
      <Onboarding />
    </Suspense>
  );
}
