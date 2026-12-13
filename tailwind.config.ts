import type { Config } from 'tailwindcss';
import { BRAND } from './src/lib/brand';

// Lato is the ELIXIR font for websites (ELIXIR Brand Guidelines 2025,
// pp. 15-17), served from src/fonts/lato/
const sans = [
  'Lato',
  'ui-sans-serif',
  'system-ui',
  '-apple-system',
  'BlinkMacSystemFont',
  'Segoe UI',
  'Roboto',
  'Helvetica Neue',
  'Arial',
  'sans-serif',
];

// Theme tokens are RGB channels in globals.css, each a brand colour or tint,
// so that opacity modifiers work, e.g. `bg-card/70`.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    // Replaces Tailwind's palette: the site uses only the brand colours
    // (src/lib/brand.ts) and the theme tokens built from them
    colors: {
      inherit: 'inherit',
      current: 'currentColor',
      transparent: 'transparent',
      white: '#FFFFFF',
      black: '#000000',
      brand: BRAND,
      background: token('background'),
      foreground: token('foreground'),
      heading: token('heading'),
      card: {
        DEFAULT: token('card'),
        foreground: token('card-foreground'),
      },
      popover: {
        DEFAULT: token('popover'),
        foreground: token('popover-foreground'),
      },
      primary: {
        DEFAULT: token('primary'),
        foreground: token('primary-foreground'),
      },
      secondary: {
        DEFAULT: token('secondary'),
        foreground: token('secondary-foreground'),
      },
      muted: {
        DEFAULT: token('muted'),
        foreground: token('muted-foreground'),
      },
      accent: {
        DEFAULT: token('accent'),
        foreground: token('accent-foreground'),
      },
      link: token('link'),
      highlight: token('highlight'),
      destructive: token('destructive'),
      success: token('success'),
      warning: token('warning'),
      border: token('border'),
      input: token('input'),
      ring: token('ring'),
    },
    extend: {
      fontFamily: {
        sans,
        // Noto Sans Mono, the brand kit's font for code, served from
        // src/fonts/noto-sans-mono/; Tailwind's base styles give it to
        // code, kbd, samp and pre
        mono: [
          'Noto Sans Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
      // The site loads Lato in 400, 700 and 900 only (src/fonts/lato/), so
      // the weights in between map to those, instead of letting browsers
      // pick or fake one: medium is regular, semibold is bold, extrabold is
      // black
      fontWeight: {
        medium: '400',
        semibold: '700',
        extrabold: '900',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
  darkMode: 'class',
} satisfies Config;

export default config;
