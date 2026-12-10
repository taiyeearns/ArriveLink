import type { Metadata, Viewport } from 'next';
import { Syne, DM_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';

const syne = Syne({
  variable: '--font-syne',
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const overusedGrotesk = localFont({
  variable: '--font-overused-grotesk',
  display: 'swap',
  src: [
    { path: '../../overused-grotesk-font/OverusedGroteskRoman-Roman.woff2', weight: '400', style: 'normal' },
    { path: '../../overused-grotesk-font/OverusedGroteskRoman-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../overused-grotesk-font/OverusedGroteskRoman-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../overused-grotesk-font/OverusedGroteskRoman-Bold.woff2', weight: '700', style: 'normal' },
  ],
});

const dmMono = DM_Mono({
  variable: '--font-dm-mono',
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '500'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1B3A2D',
};

export const metadata: Metadata = {
  title: 'ArriveLink - Plan It. Book It. Arrive.',
  description:
    'Verified transport information, real prices, and instant access to booking representatives - all in one place.',
  keywords: ['transport', 'Nigeria', 'bus booking', 'travel', 'reservation', 'ArriveLink'],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ArriveLink',
  },
  openGraph: {
    title: 'ArriveLink - Plan It. Book It. Arrive.',
    description: 'Find and compare transport routes across Nigeria. Pre-pay your seat, skip the terminal chaos.',
    type: 'website',
    siteName: 'ArriveLink',
  },
};

import { ThemeProvider } from '@/components/ui/theme-provider';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${overusedGrotesk.variable} ${dmMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="icon" href="/favicon.png" type="image/png" />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
