import type { Metadata } from 'next';
import { Caveat, Geist, Geist_Mono } from 'next/font/google';
import { Hero } from './_landing/Hero';
import { FOCUS_RING, Nav } from './_landing/Nav';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

export const metadata: Metadata = {
  title: 'Coding Coach: from your first HTML tag to a real app',
  description:
    'Go from your first HTML tag to building a real app, step by step, with a coach who is there when you get stuck.',
};

export default function HomePage() {
  return (
    <div
      data-site
      className={`${geist.variable} ${geistMono.variable} ${caveat.variable} min-h-screen overflow-x-clip bg-site-bg font-site text-site-ink antialiased`}
    >
      <a
        href="#main"
        className={`sr-only rounded-lg bg-site-bg px-3 py-2 text-[14px] text-site-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 ${FOCUS_RING}`}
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
