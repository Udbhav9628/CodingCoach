import type { Metadata } from 'next';
import { Caveat, Inter, JetBrains_Mono } from 'next/font/google';
import '@/app/globals.css';
import { PHProvider } from '@/app/providers';
import { SignInCard } from '@/app/SignInCard';
import { SITE_DESCRIPTION, SITE_TITLE } from '@/app/constants';
import { SITE_NAME, SITE_URL } from '@coding-coach/content/constants';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

const OG_IMAGE = '/og-coach-finds-bug.jpg';

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
        type: 'image/jpeg',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${caveat.variable}`}>
      <body className="bg-ivory font-sans text-ink antialiased">
        <PHProvider>
          {children}
          <SignInCard />
        </PHProvider>
      </body>
    </html>
  );
}
