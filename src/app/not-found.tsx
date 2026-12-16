import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl">Not found</h1>
        <p className="mt-2 max-w-[340px] text-fg-2">This page doesn&rsquo;t exist, or the receipt isn&rsquo;t one you have access to.</p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/app">Your receipts</LinkButton>
          <LinkButton href="/verify" variant="secondary">Check a receipt</LinkButton>
        </div>
      </div>
    </main>
  );
}
