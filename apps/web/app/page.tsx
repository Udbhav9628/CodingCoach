import { FOCUS_RING } from '@coding-coach/ui';
import { AiEra } from './_landing/AiEra';
import { Compare } from './_landing/Compare';
import { Facts } from './_landing/Facts';
import { Faq } from './_landing/Faq';
import { FinalCta } from './_landing/FinalCta';
import { Footer } from './_landing/Footer';
import { Hero } from './_landing/Hero';
import { NAV } from './_landing/landingCopy';
import { Nav } from './_landing/Nav';
import { Outcome } from './_landing/Outcome';
import { Pricing } from './_landing/Pricing';
import { Roadmap } from './_landing/Roadmap';

export default function HomePage() {
  return (
    <div data-site className="min-h-screen select-none overflow-x-clip bg-ivory text-ink">
      <a
        href="#main"
        className={`sr-only rounded-button bg-ivory px-3 py-2 text-small text-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 ${FOCUS_RING}`}
      >
        {NAV.skip}
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Compare />
        <AiEra />
        <Roadmap />
        <Outcome />
        <Facts />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
