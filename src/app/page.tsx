import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { DigitizeSection } from "@/components/landing/digitize/digitize-section";
import { BusinessSection, SiteFooter, UsesSection } from "@/components/landing/sections";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <DigitizeSection />
        <UsesSection />
        <BusinessSection />
      </main>
      <SiteFooter />
    </>
  );
}
