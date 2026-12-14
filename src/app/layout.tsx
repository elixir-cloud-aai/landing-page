import GAScript from '@/analytics/ga';
import BaseLayout from '@/components/base-layout';
import seo from '@/seo/base-seo';
// Lato, the ELIXIR font for websites, from the repository (src/fonts/lato/)
import '@/fonts/lato/lato.css';
// Noto Sans Mono, the brand kit's font for code (src/fonts/noto-sans-mono/)
import '@/fonts/noto-sans-mono/noto-sans-mono.css';
import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import React from 'react';
import { BRAND } from '@/lib/brand';
import { cn } from '@/lib/utils';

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
    <html className={cn('font-sans')} lang="en" suppressHydrationWarning>
      <body>
        {process.env.NODE_ENV === 'production' && <GAScript />}

        <BaseLayout>{children}</BaseLayout>
      </body>
    </html>
  );
}
