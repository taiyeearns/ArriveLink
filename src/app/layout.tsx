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

const aeonik = localFont({
  variable: '--font-aeonik',
  display: 'swap',
  src: [
    { path: '../../aeonik-font/Aeonik-Thin.ttf', weight: '100', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-ThinItalic.ttf', weight: '100', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Air.ttf', weight: '200', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-AirItalic.ttf', weight: '200', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Light.ttf', weight: '300', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-LightItalic.ttf', weight: '300', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-RegularItalic.ttf', weight: '400', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Medium.ttf', weight: '500', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-MediumItalic.ttf', weight: '500', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Bold.ttf', weight: '700', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-BoldItalic.ttf', weight: '700', style: 'italic' },
    { path: '../../aeonik-font/Aeonik-Black.ttf', weight: '900', style: 'normal' },
    { path: '../../aeonik-font/Aeonik-BlackItalic.ttf', weight: '900', style: 'italic' },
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
      className={`${syne.variable} ${aeonik.variable} ${dmMono.variable} h-full`}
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
