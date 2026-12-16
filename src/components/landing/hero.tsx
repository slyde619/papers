import { LinkButton } from "@/components/ui/button";
import { Receipt } from "./receipt";

const STAGGER = 0.055;
const LINE_GAP = 0.14;
const LINES = [["Every", "phone", "has", "a", "past."], ["Now", "it", "has"]] as const;
const PAYOFF_DELAY = 0.1 + (LINES[0].length + LINES[1].length) * STAGGER + LINE_GAP + 0.12;

function Word({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="rise-mask">
      <span className="rise" style={{ animationDelay: `${delay.toFixed(3)}s` }}>
        {children}
      </span>
    </span>
  );
}

export function Hero() {
  return (
    <section className="theme-dark relative overflow-hidden bg-bg text-fg">
      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-5.5 px-6 pt-16 text-center">
        <h1 className="m-0 text-[clamp(44px,6.6vw,96px)] leading-[0.96] font-medium tracking-[-0.05em]">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.map((word, wi) => (
                <span key={wi}>
                  <Word delay={0.1 + (li * LINES[0].length + wi) * STAGGER + li * LINE_GAP}>{word}</Word>{" "}
                </span>
              ))}
              {li === 1 && (
                <Word delay={PAYOFF_DELAY}>
                  <em className="text-accent">papers.</em>
                </Word>
              )}
            </span>
          ))}
        </h1>
        <p className="blur-in max-w-[540px] text-lg text-balance text-fg-2" style={{ animationDelay: "0.7s" }}>
          One receipt that follows the phone, from the shop to every owner after.
        </p>
        <div className="blur-in flex flex-wrap justify-center gap-3" style={{ animationDelay: "0.9s" }}>
          <LinkButton href="/welcome" size="lg">
            Get your papers
          </LinkButton>
          <LinkButton href="/verify" size="lg" variant="secondary">
            Check a receipt
          </LinkButton>
        </div>
      </div>

      <div className="relative mx-auto mt-11 w-[380px] max-w-[calc(100%-48px)]">
        <Receipt />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[210px] bg-[linear-gradient(to_bottom,transparent,color-mix(in_srgb,var(--bg)_8%,transparent)_18%,color-mix(in_srgb,var(--bg)_25%,transparent)_36%,color-mix(in_srgb,var(--bg)_50%,transparent)_54%,color-mix(in_srgb,var(--bg)_78%,transparent)_72%,color-mix(in_srgb,var(--bg)_95%,transparent)_88%,var(--bg))]"
      />
    </section>
  );
}
