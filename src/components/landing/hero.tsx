import { LinkButton } from "@/components/ui/button";
import { Receipt } from "./receipt";
import { delay, STAGGER, Word } from "./rise";

const START = 0.05;
const LINE_GAP = 0.06;
const LINES = [["Every", "phone", "has", "a", "past."], ["Now", "it", "has"]] as const;
const wordAt = (li: number, wi: number) => START + (li * LINES[0].length + wi) * STAGGER + li * LINE_GAP;
// The payoff gets one extra beat so it lands on its own.
const PAYOFF_AT = wordAt(1, LINES[1].length) + 0.08;

export function Hero() {
  return (
    <section className="theme-dark relative overflow-hidden bg-bg text-fg">
      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-5.5 px-6 pt-16 text-center">
        <h1 className="m-0 text-[clamp(44px,6.6vw,96px)] leading-[0.96] font-medium tracking-[-0.05em]">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.map((word, wi) => (
                <span key={wi}>
                  <Word at={wordAt(li, wi)}>{word}</Word>{" "}
                </span>
              ))}
              {li === 1 && (
                <Word at={PAYOFF_AT}>
                  <em className="text-accent">papers.</em>
                </Word>
              )}
            </span>
          ))}
        </h1>
        <p className="fade-up max-w-[540px] text-lg text-balance text-fg-2" style={delay(0.4)}>
          One receipt that follows the phone, from the shop to every owner after.
        </p>
        <div className="fade-up flex flex-wrap justify-center gap-3" style={delay(0.5)}>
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
