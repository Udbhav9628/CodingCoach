import type { Metadata } from 'next';
import { Hero } from './_landing/Hero';
import { FOCUS_RING } from '@coding-coach/ui';
import { Nav } from './_landing/Nav';

export const metadata: Metadata = {
  title: 'Coding Coach: become a full-stack developer who builds with AI',
  description:
    "Step by step from HTML to a full-stack app you'd really use with your class. A coach that shows you, checks your work, and never just hands you the answer.",
};

export default function HomePage() {
  return (
    <div data-site className="min-h-screen overflow-x-clip bg-ivory text-ink">
      <a
        href="#main"
        className={`sr-only rounded-button bg-ivory px-3 py-2 text-small text-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 ${FOCUS_RING}`}
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
      </main>
    </div>
  );
}
