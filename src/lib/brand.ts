/**
 * The colours of the site: the palette of the ELIXIR On-Cloud brand kit
 * (release v1.1.0, https://github.com/elixir-cloud-aai/brand/releases/tag/v1.1.0),
 * the ELIXIR brand colours and the kit's own additions. Tailwind's theme in
 * `src/styles/globals.css` repeats them (for classes such as
 * `bg-brand-royal`). Its theme tokens and a few literals (e.g. three.js
 * colours, the home page background) are written out separately as well;
 * `src/test/brand.test.ts` checks that the theme has exactly these colours,
 * and that each of the others is one of them or of their tints. See "Brand" in the README for their roles.
 */
export const BRAND = {
  // Each comment: the role in the brand kit, then the site's use where it
  // differs (see "Brand" in the README)
  /** Headings, dark areas, Trust category. */
  royal: '#023452',
  /** Gradient end on dark areas; on the site: code blocks, dark-mode pages. */
  'royal-deep': '#012538',
  /** Body text. */
  grey: '#4D4848',
  /** Action, highlights, figures; text only on dark backgrounds. */
  orange: '#F47D20',
  /** Federation, Compute category, links; text only on dark backgrounds. */
  teal: '#2AABBF',
  /** Sparingly (ELIXIR accent); text only on dark backgrounds. */
  olive: '#BEBF32',
  /** Light content areas (ELIXIR template background). */
  paper: '#FAF9F6',
  /** Cards on paper. */
  tint: '#EEF2F4',
  /** Captions on paper; on the site: decorative lines (2.8:1 on paper). */
  muted: '#8A9BA6',
  /** Captions on royal blue. */
  'muted-dark': '#9FB6C6',
} as const;

/**
 * The tints that the ELIXIR Brand Guidelines (2025, p. 14) allow besides the
 * full colours: 75, 50 and 25 % of a colour on white.
 */
export const TINT_LEVELS = [0.75, 0.5, 0.25] as const;

/**
 * Mixes a colour with white.
 *
 * @param hex - The colour, as `#RRGGBB`.
 * @param level - The share of the colour, from 0 (white) to 1 (the colour).
 * @returns The tint, as `#RRGGBB` in upper case.
 */
export function tint(hex: string, level: number): string {
  const channels = [1, 3, 5].map((start) =>
    parseInt(hex.slice(start, start + 2), 16),
  );
  return `#${channels
    .map((channel) =>
      Math.round(channel * level + 255 * (1 - level))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()}`;
}
