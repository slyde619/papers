import { LinkButton } from "@/components/ui/button";
import { CompareStage } from "./compare-stage";
import { DIGITIZE_DEMO, STAGE, type DigitizeData } from "./data";
import { PaperInvoice } from "./paper-invoice";
import { PapersRecord } from "./papers-record";
import { RevealOnView } from "./reveal-on-view";

const STAGGER = 0.055;
const WORDS = ["Paper", "in."] as const;

function Word({
  children,
  delay,
}: {
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <span className="rise-mask">
      <span className="rise" style={{ animationDelay: `${delay.toFixed(3)}s` }}>
        {children}
      </span>
    </span>
  );
}

export function DigitizeSection({
  data = DIGITIZE_DEMO,
}: {
  data?: DigitizeData;
}) {
  return (
    <section className="theme-dark relative overflow-hidden bg-bg px-6 pt-30 pb-26 text-fg">
      <RevealOnView className="relative mx-auto flex max-w-190 flex-col items-center gap-5 text-center">
        <h2 className="m-0 text-[clamp(40px,5.6vw,80px)] leading-[0.98] font-medium tracking-tighter">
          {WORDS.map((w, i) => (
            <span key={w}>
              <Word delay={i * STAGGER}>{w}</Word>{" "}
            </span>
          ))}
          <Word delay={2 * STAGGER + 0.08}>
            <em className="text-accent">Papers</em>
          </Word>{" "}
          <Word delay={3 * STAGGER + 0.08}>out.</Word>
        </h2>
        <p
          className="blur-in text-lg text-fg-2"
          style={{ animationDelay: "0.45s" }}
        >
          Photograph an old receipt. Pass it on when you sell.
        </p>
      </RevealOnView>

      {/* TODO: real mobile layout */}
      <div
        className="relative mx-auto mt-15 max-[660px]:-mb-77.5 max-[660px]:ml-[calc(50%-300px)] max-[660px]:origin-top max-[660px]:scale-[0.58]"
        style={{ width: STAGE.width }}
      >
        <CompareStage
          label="Compare the photo of the paper invoice with the Papers receipt"
          paper={<PaperInvoice data={data} />}
          papers={<PapersRecord data={data} />}
        />
      </div>

      <div className="mt-12 flex justify-center">
        <LinkButton href="/signin?next=/app/scan" size="lg">
          Scan a receipt
        </LinkButton>
      </div>
    </section>
  );
}
