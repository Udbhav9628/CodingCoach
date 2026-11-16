import type { Metadata } from 'next';
import { Caveat, Inter, JetBrains_Mono } from 'next/font/google';
import '@/app/globals.css';
import { PHProvider } from '@/app/providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

export const metadata: Metadata = {
  title: 'codingcoach.dev - Learn JavaScript visually for free',
  description: 'Stop copy-pasting. Start actually learning.',
  metadataBase: new URL('https://codingcoach.dev'),
  openGraph: {
    title: 'codingcoach.dev - Learn JavaScript visually for free',
    description: 'Stop copy-pasting. Start actually learning.',
    url: 'https://codingcoach.dev',
    siteName: 'codingcoach.dev',
    images: [
      {
        url: 'https://codingcoach.dev/og-image.png',
        width: 1200,
        height: 630,
        alt: 'codingcoach.dev - Learn JavaScript visually for free',
        type: 'image/png',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'codingcoach.dev - Learn JavaScript visually for free',
    description: 'Stop copy-pasting. Start actually learning.',
    images: ['https://codingcoach.dev/og-image.png'],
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
        <PHProvider>{children}</PHProvider>
      </body>
    </html>
  );
}
