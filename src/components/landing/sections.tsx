import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { LinkButton } from "@/components/ui/button";
import { PapersLockup } from "@/components/brand/papers-lockup";
import { EdgeLines, Iso } from "./iso";
import { RevealOnView } from "./digitize/reveal-on-view";

/** Same masked word-rise as the hero and digitize headings. */
function RiseText({ text, delay = 0 }: { text: string; delay?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="rise-mask">
        <span className="rise" style={{ animationDelay: `${(delay + i * 0.04).toFixed(3)}s` }}>{word}</span>
      </span>{" "}
    </span>
  ));
}

const fade = (delay: number) => ({ animationDelay: `${delay}s` });

const USES = [
  { art: "devices", size: "w-[54%]", title: "Selling a phone or laptop", body: "Transfer the receipt to the buyer. The proof of purchase and the warranty claim go with the device." },
  { art: "briefcase", size: "w-[54%]", title: "Expenses at work", body: "Send the receipt to whoever files the claim. The history shows it came from you." },
  { art: "gift", size: "w-[40%]", title: "Gifts", body: "Give the receipt to the person you bought for, so they can return or exchange it without asking you." },
  { art: "tag", size: "w-[40%]", title: "Buying second-hand", body: "Ask the seller for the receipt ID before you pay, and check it here first." },
];

export function UsesSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:py-28">
      <RevealOnView>
        <h2 className="max-w-[640px] text-[32px] leading-[38px] sm:text-[40px] sm:leading-[46px]">
          <RiseText text="A receipt is proof of who paid. Papers lets that proof move." />
        </h2>
      </RevealOnView>
      <RevealOnView className="mt-12">
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {USES.map((u, i) => (
            <li key={u.title} className="blur-in" style={fade(0.1 + i * 0.08)}>
              <div className="relative grid aspect-[16/9] place-items-center sm:aspect-[4/3] overflow-hidden rounded-xl bg-surface text-fg shadow-[var(--shadow-card)]">
                <EdgeLines reach="calc(22% - 14px)" />
                <Iso name={u.art} className={`max-h-[78%] object-contain ${u.size}`} />
              </div>
              <h3 className="mt-5 text-lg font-medium">{u.title}</h3>
              <p className="mt-1.5 text-fg-2">{u.body}</p>
            </li>
          ))}
        </ul>
      </RevealOnView>
    </section>
  );
}

const BUSINESS = [
  { art: "shield", title: "Fingerprinted at issue", body: "Every receipt stores a SHA-256 fingerprint of its items and totals. Change a number and verification fails." },
  { art: "file", title: "A PDF when someone asks for paper", body: "Any receipt downloads as a PDF with its QR code, ready to print or attach." },
  { art: "files", title: "Your issued receipts in one list", body: "Search by ID, item or customer email, including receipts that have since changed owners." },
];

export function BusinessSection() {
  return (
    <section className="bg-fg text-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <RevealOnView className="max-w-[520px]">
            <h2 className="text-[32px] leading-[38px] sm:text-[40px] sm:leading-[46px]">
              <RiseText text="For businesses, a receipt is one email address away." />
            </h2>
            <p className="blur-in mt-4 text-lg opacity-70" style={fade(0.35)}>
              Type the customer&rsquo;s email, add the items, and send. They don&rsquo;t need the app installed. The receipt is waiting when they sign in.
            </p>
            <div className="blur-in mt-8" style={fade(0.5)}>
              <LinkButton href="/signin?next=/app/issue" size="lg" variant="secondary" className="border-transparent">
                Start issuing receipts
              </LinkButton>
            </div>
          </RevealOnView>
          <RevealOnView className="relative grid min-h-[260px] place-items-center lg:min-h-[340px]">
            <EdgeLines reach="calc(50% - min(26vw, 150px) - 12px)" />
            <div className="blur-in" style={fade(0.2)}>
              <Iso name="mail" inverse className="w-[min(52vw,300px)]" />
            </div>
          </RevealOnView>
        </div>

        <RevealOnView className="mt-16 lg:mt-20">
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 border-t border-bg/15 pt-10 sm:grid-cols-3">
            {BUSINESS.map((f, i) => (
              <li key={f.title} className="blur-in" style={fade(i * 0.08)}>
                <Iso name={f.art} inverse className="-ml-1.5 w-14" />
                <p className="mt-4 font-medium">{f.title}</p>
                <p className="mt-1 opacity-70">{f.body}</p>
              </li>
            ))}
          </ul>
        </RevealOnView>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1200px] px-4 pt-20 pb-10 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
        <RevealOnView>
          <h2 className="text-[28px] leading-[34px]">
            <RiseText text="Start with a receipt you already have." />
          </h2>
          <Link href="/welcome" style={fade(0.3)} className="blur-in pressable mt-4 inline-flex h-11 items-center gap-2 font-medium text-accent hover:underline">
            Open Papers <ArrowRight weight="bold" className="size-4" aria-hidden />
          </Link>
        </RevealOnView>
      </div>
      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line-soft pt-6 text-sm text-fg-2">
        <PapersLockup />
        <nav className="-my-3 flex gap-6" aria-label="Footer">
          <Link href="/verify" className="inline-flex h-11 items-center hover:text-fg">Check a receipt</Link>
          <Link href="/signin" className="inline-flex h-11 items-center hover:text-fg">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
