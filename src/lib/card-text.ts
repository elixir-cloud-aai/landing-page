// Length limits of the card texts (Toolkit, Testbed, Trust), checked by the
// data tests: how wide a text renders is estimated from Lato's glyph widths
// (src/lib/lato-widths.json, written by scripts/lato-widths.py). Kerning is
// ignored, which makes the estimate a little wide, and SAFETY keeps a margin.
import widths from './lato-widths.json';

const WIDTHS: Record<string, number> = widths;
// Characters missing from the table count as wide as the widest letter
const FALLBACK = WIDTHS.W;

// Font size of the card texts in px (`text-sm` in tailwind.config.ts); change it with the
// classes of the sections in src/components/catalog/card.tsx
export const CARD_TEXT_PX = 15;

// A text may use this share of the space it has
export const SAFETY = 0.97;

// The layout at common laptop widths (1366 and 1440 px), in px: sections are
// `max-w-7xl` (1280) with `lg:px-8` (32 each side), so the cards get the same
// width at both, and at every width from about 1300 px. Narrower windows
// (tablets) have narrower cards, where texts may take more lines; the
// sections still line up. Keep in step with `CardGrid` and the sections of
// card.tsx.
export const CARD_LAYOUT = {
  content: 1280 - 2 * 32,
  gap: 24,
  border: 1,
  padding: 24,
  // The logo or initials next to the title and subtitle (h-11, gap-4)
  logo: 44 + 16,
  // The large logo next to the title and period of a grant (h-16, gap-4)
  largeLogo: 64 + 16,
  // The check mark in front of each value proposition (h-4, gap-2.5)
  check: 16 + 10,
} as const;

// Font size of the card titles in px (`text-lg` in tailwind.config.ts) and
// their tracking in em (`tracking-tight`)
export const CARD_TITLE_PX = 19;
const CARD_TITLE_TRACKING = -0.025;

export const CARD_LIMITS = {
  // Lines at the widths above
  taglineLines: 1,
  descriptionLines: 4,
  pointLines: 2,
  // Value propositions per card
  points: 3,
} as const;

export type CardColumns = 2 | 3;

// The columns of each page's cards at the widths above: the pages and the
// data tests both read them
export const CARD_COLUMNS = {
  products: 3,
  coreServices: 2,
  standards: 2,
  nodes: 3,
  funding: 3,
  contributors: 3,
} as const satisfies Record<string, CardColumns>;

/** The width in px of a text in one line */
export function textWidth(text: string, px: number = CARD_TEXT_PX): number {
  let em = 0;
  for (const char of text) {
    em += WIDTHS[char] ?? FALLBACK;
  }
  return em * px;
}

/**
 * The number of lines a text takes in the given width, wrapped at spaces
 * (as the browser does, without hyphenation). A word wider than the line
 * starts on a line of its own and breaks anywhere (`overflow-wrap` of Card).
 */
export function lineCount(
  text: string,
  width: number,
  px: number = CARD_TEXT_PX,
): number {
  const space = textWidth(' ', px);
  let lines = 1;
  let current = 0;
  // Breaks at ordinary white space only: no-break spaces keep words together
  text
    .split(/[ \t\n\r]+/)
    .filter(Boolean)
    .forEach((word) => {
      const w = textWidth(word, px);
      if (current === 0) {
        current = w;
      } else if (current + space + w <= width) {
        current += space + w;
      } else {
        lines += 1;
        current = w;
      }
      if (current > width) {
        current = 0;
        for (const char of word) {
          const c = textWidth(char, px);
          if (current > 0 && current + c > width) {
            lines += 1;
            current = 0;
          }
          current += c;
        }
      }
    });
  return lines;
}

/** The widths of the text areas of a card in a grid of this many columns */
export function cardTextWidths(columns: CardColumns) {
  const { content, gap, border, padding, logo, largeLogo, check } = CARD_LAYOUT;
  const card = (content - gap * (columns - 1)) / columns;
  const inner = (card - 2 * border - 2 * padding) * SAFETY;
  return {
    description: inner,
    tagline: inner - logo * SAFETY,
    // Next to a large logo: title and subtitle
    largeHeader: inner - largeLogo * SAFETY,
    point: inner - check * SAFETY,
  };
}

/**
 * The width of a card title in px. Titles are bold, about as wide as Lato
 * Regular without kerning: "2024-TECHNOLOGY-Compute", the longest of a grant,
 * is 250 px wide in the browser and 254 px here.
 */
export function titleWidth(text: string): number {
  return (
    textWidth(text, CARD_TITLE_PX) +
    text.length * CARD_TITLE_TRACKING * CARD_TITLE_PX
  );
}

// The tags of a contributor's card, in px: the width of the tag list in the
// narrowest card with two columns (a window of 768 px) and with three, and the
// size of `Tag` (text-[12px], px-2, border) and of the gap. Two lines show the
// tags of all but a few people; the rest is behind "More...". Keep in step
// with the row heights of the person layout in card.tsx.
export const CARD_TAGS = {
  lines: 2,
  narrow: ((768 - 2 * 24 - 24) / 2 - 2 - 2 * 24) * SAFETY,
  wide: cardTextWidths(3).description,
  px: 12,
  padding: 18,
  gap: 6,
  // The button "More...": its text (`text-xs`), icon and margins
  more: 76,
} as const;

// The number of lines that items of these widths take, side by side
function itemLines(items: readonly number[], width: number, gap: number) {
  let lines = 0;
  let current = Infinity;
  items.forEach((item) => {
    if (current + gap + item <= width) {
      current += gap + item;
    } else {
      lines += 1;
      current = item;
    }
  });
  return lines;
}

/**
 * How many of a person's tags their card shows at first, with two columns or
 * fewer (`narrow`) or with three (`wide`): all, if they fit the lines of the
 * card, else as many as leave room for "More...", at least one.
 */
export function visibleTagCount(
  tags: readonly string[],
  columns: 'narrow' | 'wide',
): number {
  const { lines, px, padding, gap, more } = CARD_TAGS;
  const width = CARD_TAGS[columns];
  const items = tags.map((tag) => textWidth(tag, px) + padding);
  if (itemLines(items, width, gap) <= lines) {
    return tags.length;
  }
  let count = tags.length - 1;
  while (
    count > 1 &&
    itemLines([...items.slice(0, count), more], width, gap) > lines
  ) {
    count -= 1;
  }
  return count;
}

export interface CardTexts {
  tagline: string;
  description: string;
  points: string[];
}

/** What breaks the limits, in words for a test message; empty if nothing */
export function cardTextProblems(
  texts: CardTexts,
  columns: CardColumns,
): string[] {
  const width = cardTextWidths(columns);
  const problems: string[] = [];
  const taglineWidth = textWidth(texts.tagline);
  if (taglineWidth > width.tagline) {
    problems.push(
      `tagline "${texts.tagline}" is ${Math.round(taglineWidth)} px wide, ` +
        `${Math.floor(width.tagline)} px fit in one line`,
    );
  }
  const descriptionLines = lineCount(texts.description, width.description);
  if (descriptionLines > CARD_LIMITS.descriptionLines) {
    problems.push(
      `description takes ${descriptionLines} lines, at most ` +
        `${CARD_LIMITS.descriptionLines} allowed`,
    );
  }
  if (texts.points.length !== CARD_LIMITS.points) {
    problems.push(
      `${texts.points.length} value propositions, ${CARD_LIMITS.points} needed`,
    );
  }
  if (new Set(texts.points).size !== texts.points.length) {
    problems.push('value propositions repeat');
  }
  texts.points.forEach((point) => {
    const lines = lineCount(point, width.point);
    if (lines > CARD_LIMITS.pointLines) {
      problems.push(
        `value proposition "${point}" takes ${lines} lines, at most ` +
          `${CARD_LIMITS.pointLines} allowed`,
      );
    }
  });
  return problems;
}
