import { describe, expect, it } from 'vitest';
import {
  CARD_LIMITS,
  cardTextProblems,
  cardTextWidths,
  lineCount,
  textWidth,
} from './card-text';
import widths from './lato-widths.json';

const ok = {
  tagline: 'Short tagline',
  description: 'A short description.',
  points: ['One', 'Two', 'Three'],
};

describe('textWidth', () => {
  it('adds the glyph widths, scaled by the font size', () => {
    const table = widths as Record<string, number>;
    expect(textWidth('ab', 10)).toBeCloseTo((table.a + table.b) * 10);
    expect(textWidth('ab', 20)).toBeCloseTo(2 * textWidth('ab', 10));
    expect(textWidth('')).toBe(0);
  });

  it('counts unknown characters as wide as "W"', () => {
    expect(textWidth('中')).toBeCloseTo(textWidth('W'));
  });

  it('knows the characters of the data files', () => {
    const table = widths as Record<string, number>;
    ['é', 'á', '–', '’', '…', '™', '®', '·'].forEach((char) =>
      expect(table[char], char).toBeGreaterThan(0),
    );
  });
});

describe('lineCount', () => {
  it('wraps at spaces', () => {
    const word = textWidth('word');
    const space = textWidth(' ');
    expect(lineCount('word word', 2 * word + space + 0.1)).toBe(1);
    expect(lineCount('word word', 2 * word + space - 0.1)).toBe(2);
    expect(lineCount('word word word', word)).toBe(3);
  });

  it('keeps words joined by a no-break space together', () => {
    const width = textWidth('10 MiB');
    expect(lineCount('10 MiB', width - 1)).toBe(2);
    expect(lineCount('a 10\u00a0MiB', width)).toBe(2);
    expect(lineCount('a 10 MiB', textWidth('a 10'))).toBe(2);
  });

  it('breaks a word wider than the line, as the cards do', () => {
    const letter = textWidth('m');
    expect(lineCount('mmmmm', 2 * letter)).toBe(3);
    // It starts on a line of its own, and the next word follows its end
    expect(lineCount('m mmmmm', 2 * letter)).toBe(4);
    expect(lineCount('mmm m', 2 * letter + textWidth(' '))).toBe(2);
    expect(lineCount('', 10)).toBe(1);
  });
});

describe('cardTextWidths', () => {
  it('gives two-column cards more room than three-column ones', () => {
    const two = cardTextWidths(2);
    const three = cardTextWidths(3);
    expect(two.tagline).toBeGreaterThan(three.tagline);
    // The logo takes room from the tagline, the check mark from the points
    expect(three.tagline).toBeLessThan(three.description);
    expect(three.point).toBeLessThan(three.description);
  });

  // 1216 px of content, 24 px gaps, 1 px borders, 24 px padding, 3% margin
  it('matches the layout at 1366 and 1440 px', () => {
    expect(cardTextWidths(3).description).toBeCloseTo(
      ((1216 - 48) / 3 - 50) * 0.97,
    );
  });
});

describe('cardTextProblems', () => {
  it('accepts texts within the limits', () => {
    expect(cardTextProblems(ok, 3)).toEqual([]);
  });

  it('reports a tagline that wraps', () => {
    const tagline = 'A tagline far too long to fit next to the logo of a card';
    expect(cardTextProblems({ ...ok, tagline }, 3)).toEqual([
      expect.stringContaining(`tagline "${tagline}"`),
    ]);
    // The same tagline fits a wider card
    expect(cardTextProblems({ ...ok, tagline }, 2)).toEqual([]);
  });

  it('reports a description that is too long', () => {
    const description = 'word '.repeat(80);
    expect(cardTextProblems({ ...ok, description }, 3)).toEqual([
      expect.stringContaining(
        `at most ${CARD_LIMITS.descriptionLines} allowed`,
      ),
    ]);
  });

  it('asks for exactly three value propositions of at most two lines', () => {
    expect(cardTextProblems({ ...ok, points: ['One', 'Two'] }, 3)).toEqual([
      '2 value propositions, 3 needed',
    ]);
    expect(
      cardTextProblems({ ...ok, points: ['One', 'One', 'Two'] }, 3),
    ).toEqual(['value propositions repeat']);
    const long = 'word '.repeat(40);
    expect(
      cardTextProblems({ ...ok, points: ['One', 'Two', long] }, 3),
    ).toEqual([expect.stringContaining('value proposition "word')]);
  });
});
