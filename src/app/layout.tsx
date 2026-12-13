import GAScript from '@/analytics/ga';
import BaseLayout from '@/components/base-layout';
import seo from '@/seo/base-seo';
import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { Lato } from 'next/font/google';
import React from 'react';
import { BRAND } from '@/lib/brand';
import { cn } from '@/lib/utils';

// Lato, the ELIXIR font for websites (ELIXIR Brand Guidelines 2025,
// pp. 15-17): regular and bold, as the guidelines show, plus the italics.
// next/font downloads it at build time and serves it from the site itself, so
// visitors' browsers never contact Google
const lato = Lato({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-lato',
});

export const metadata: Metadata = seo;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: BRAND.paper },
    { media: '(prefers-color-scheme: dark)', color: BRAND['royal-deep'] },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      className={cn(lato.variable, 'font-sans')}
      lang="en"
      suppressHydrationWarning
    >
      <body>
        {process.env.NODE_ENV === 'production' && <GAScript />}

        <BaseLayout>{children}</BaseLayout>
      </body>
    </html>
  );
}
