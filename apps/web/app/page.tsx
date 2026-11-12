import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Hero } from './_landing/Hero';
import { FOCUS_RING, Nav } from './_landing/Nav';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  title: 'Coding Coach: learn to code by building one real web app',
  description:
    'A coach that knows what you have learned and where you get stuck helps you inside your own code, until you have built and deployed a full app.',
};

export default function HomePage() {
  return (
    <div
      data-site
      className={`${geist.variable} ${geistMono.variable} min-h-screen bg-site-bg font-site text-site-ink antialiased`}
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
