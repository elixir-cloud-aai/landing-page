/**
 * The colours of the site: the ELIXIR brand colours and the helpers of the
 * ELIXIR On-Cloud brand kit. `tailwind.config.ts` takes them from here
 * (classes such as `bg-brand-royal`). The theme tokens in
 * `src/styles/globals.css` and a few literals (e.g. three.js colours, the
 * home page background) are written out separately;
 * `src/test/brand.test.ts` checks that each is one of these colours or one
 * of their tints. See "Brand" in the README for their roles.
 */
export const BRAND = {
  /** ELIXIR royal blue: headings, dark areas, primary buttons. */
  royal: '#023452',
  /** Page background and panels of dark areas (brand kit). */
  'royal-deep': '#012538',
  /** ELIXIR dark grey: body text. */
  grey: '#4D4848',
  /** ELIXIR bright orange: highlights; as text only on dark backgrounds. */
  orange: '#F47D20',
  /**
   * The teal of the ELIXIR On-Cloud logo: federation; as text (links) only
   * on dark backgrounds.
   */
  teal: '#2AABBF',
  /** ELIXIR accent, used sparingly; as text only on dark backgrounds. */
  olive: '#BEBF32',
  /** Light content areas (ELIXIR template background). */
  paper: '#FAF9F6',
  /** Cards and hover areas on paper. */
  tint: '#EEF2F4',
  /** Decorative lines and marks; too light for text on paper. */
  muted: '#8A9BA6',
  /** Secondary text on royal blue and royal deep. */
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
