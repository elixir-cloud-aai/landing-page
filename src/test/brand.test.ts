import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRAND, tint, TINT_LEVELS } from '@/lib/brand';
import { CARD_TEXT_PX, CARD_TITLE_PX } from '@/lib/card-text';
import baseSeo from '@/seo/base-seo';

// Checks that the site follows the ELIXIR brand (ELIXIR Brand Guidelines
// 2025, which apply to ELIXIR Commissioned Services): the brand colours only,
// Lato as the web font, and the ELIXIR On-Cloud brand kit's logos only.

const root = resolve(__dirname, '../..');
const src = join(root, 'src');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

// The variables in a stylesheet's `@theme` blocks (without nested blocks)
const themeIn = (path: string) =>
  new Map(
    [
      ...read(path)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .matchAll(/@theme(?: [\w ]+)?\s*{([^}]*)}/g),
    ].flatMap(([, block]) =>
      [...block.matchAll(/--([\w*-]+):\s*([^;]+);/g)].map(
        ([, name, value]): [string, string] => [
          name,
          value.replace(/\s+/g, ' '),
        ],
      ),
    ),
  );
const theme = themeIn('src/styles/globals.css');

// A theme's variables in one namespace, e.g. `text` for `--text-*`
const themeOf = (namespace: string, from = theme): Record<string, string> =>
  Object.fromEntries(
    [...from]
      .filter(([name]) => name.startsWith(`${namespace}-`))
      .map(([name, value]) => [name.slice(namespace.length + 1), value]),
  );

// The ELIXIR On-Cloud brand kit (v1.1.0) files the site serves
const BRAND_KIT = '/brand/';

// The brand colours, their allowed tints (guidelines p. 14), white and black
// (black only for shadows, which carry an opacity)
const allowed = new Set(
  [
    ...Object.values(BRAND),
    ...(['royal', 'grey', 'orange', 'teal', 'olive'] as const).flatMap((name) =>
      TINT_LEVELS.map((level) => tint(BRAND[name], level)),
    ),
    '#FFFFFF',
    '#000000',
  ].map((hex) => hex.toUpperCase()),
);

// All source files of the site, without the tests
const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return name === 'test' ? [] : sources(path);
    }
    return /\.(tsx?|css)$/.test(name) && !/\.test\.tsx?$/.test(name)
      ? [path]
      : [];
  });

// Tailwind's own palette, which the brand replaces, the old colours, and black
// for anything but shadows
const TAILWIND_PALETTE =
  /\b(?:bg|text|from|via|to|border|ring|fill|stroke|shadow|outline|decoration|placeholder|caret|accent|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+|\belixir(?:blue|green|yellow|red)\b|\b(?:bg|text|from|via|to|border|ring|fill|stroke|outline|decoration)-black\b/g;

// The one file that may use a black text colour: the envelope next to the
// brands' logomarks, whose official files are black
const BLACK_ICON = 'src/components/catalog/contributor-card.tsx';

// Named CSS colours (all but white and black) where a colour value goes: CSS
// properties, style objects, JSX props and three.js colours
const NAMED_COLOURS = [
  'aliceblue',
  'antiquewhite',
  'aqua',
  'aquamarine',
  'azure',
  'beige',
  'bisque',
  'blanchedalmond',
  'blue',
  'blueviolet',
  'brown',
  'burlywood',
  'cadetblue',
  'chartreuse',
  'chocolate',
  'coral',
  'cornflowerblue',
  'cornsilk',
  'crimson',
  'cyan',
  'darkblue',
  'darkcyan',
  'darkgoldenrod',
  'darkgray',
  'darkgreen',
  'darkgrey',
  'darkkhaki',
  'darkmagenta',
  'darkolivegreen',
  'darkorange',
  'darkorchid',
  'darkred',
  'darksalmon',
  'darkseagreen',
  'darkslateblue',
  'darkslategray',
  'darkslategrey',
  'darkturquoise',
  'darkviolet',
  'deeppink',
  'deepskyblue',
  'dimgray',
  'dimgrey',
  'dodgerblue',
  'firebrick',
  'floralwhite',
  'forestgreen',
  'fuchsia',
  'gainsboro',
  'ghostwhite',
  'gold',
  'goldenrod',
  'gray',
  'green',
  'greenyellow',
  'grey',
  'honeydew',
  'hotpink',
  'indianred',
  'indigo',
  'ivory',
  'khaki',
  'lavender',
  'lavenderblush',
  'lawngreen',
  'lemonchiffon',
  'lightblue',
  'lightcoral',
  'lightcyan',
  'lightgoldenrodyellow',
  'lightgray',
  'lightgreen',
  'lightgrey',
  'lightpink',
  'lightsalmon',
  'lightseagreen',
  'lightskyblue',
  'lightslategray',
  'lightslategrey',
  'lightsteelblue',
  'lightyellow',
  'lime',
  'limegreen',
  'linen',
  'magenta',
  'maroon',
  'mediumaquamarine',
  'mediumblue',
  'mediumorchid',
  'mediumpurple',
  'mediumseagreen',
  'mediumslateblue',
  'mediumspringgreen',
  'mediumturquoise',
  'mediumvioletred',
  'midnightblue',
  'mintcream',
  'mistyrose',
  'moccasin',
  'navajowhite',
  'navy',
  'oldlace',
  'olive',
  'olivedrab',
  'orange',
  'orangered',
  'orchid',
  'palegoldenrod',
  'palegreen',
  'paleturquoise',
  'palevioletred',
  'papayawhip',
  'peachpuff',
  'peru',
  'pink',
  'plum',
  'powderblue',
  'purple',
  'rebeccapurple',
  'red',
  'rosybrown',
  'royalblue',
  'saddlebrown',
  'salmon',
  'sandybrown',
  'seagreen',
  'seashell',
  'sienna',
  'silver',
  'skyblue',
  'slateblue',
  'slategray',
  'slategrey',
  'snow',
  'springgreen',
  'steelblue',
  'tan',
  'teal',
  'thistle',
  'tomato',
  'turquoise',
  'violet',
  'wheat',
  'whitesmoke',
  'yellow',
  'yellowgreen',
].join('|');
const NAMED_COLOUR = new RegExp(
  `(?:\\b(?:color|fill|stroke|background(?:-color)?|border(?:-color)?)\\s*:\\s*|\\b[a-zA-Z]*[cC]olou?r\\s*[:=]\\s*\\{?\\s*['"\`]|new Color\\(\\s*['"\`])(?:${NAMED_COLOURS})\\b`,
  'gi',
);

const toHex = (channels: string) =>
  `#${channels
    .trim()
    .split(/\s+/)
    .map((channel) => Number(channel).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;

describe('Brand colours', () => {
  it('lists the ELIXIR colours and the logo teal', () => {
    expect(BRAND.royal).toBe('#023452');
    expect(BRAND.grey).toBe('#4D4848');
    expect(BRAND.orange).toBe('#F47D20');
    expect(BRAND.teal).toBe('#2AABBF');
  });

  it('recognises named colours as colour values', () => {
    const named = (text: string) => text.match(NAMED_COLOUR) ?? [];
    expect(named('a { color: red; }')).toHaveLength(1);
    expect(named('<Ring color="teal" />')).toHaveLength(1);
    expect(named("{ backgroundColor: 'navy' }")).toHaveLength(1);
    expect(named("new Color('orange')")).toHaveLength(1);
    expect(named('a { color: white; fill: black }')).toEqual([]);
    expect(named('Red, green and blue are named colours.')).toEqual([]);
  });

  it('mixes tints with white', () => {
    expect(tint('#000000', 0.5)).toBe('#808080');
    expect(tint(BRAND.royal, 1)).toBe('#023452');
    expect(tint(BRAND.royal, 0)).toBe('#FFFFFF');
  });

  it('gives Tailwind only the brand colours and the theme tokens', () => {
    const { '*': palette, white, black, ...colors } = themeOf('color');
    // Tailwind's palette is gone
    expect(palette).toBe('initial');
    expect([white, black]).toEqual(['#ffffff', '#000000']);
    const brand = Object.entries(colors).filter(([name]) =>
      name.startsWith('brand-'),
    );
    expect(
      Object.fromEntries(
        brand.map(([name, hex]) => [
          name.replace('brand-', ''),
          hex.toUpperCase(),
        ]),
      ),
    ).toEqual(BRAND);
    const tokens = Object.entries(colors).filter(
      ([name]) => !name.startsWith('brand-'),
    );
    // Exactly the tokens that globals.css defines
    const rootBlock = /:root\s*{([^}]*)}/.exec(
      read('src/styles/globals.css'),
    )![1];
    expect(tokens.map(([name]) => name).sort()).toEqual(
      Object.keys(tokensOf(rootBlock)).sort(),
    );
    tokens.forEach(([name, value]) =>
      expect(value).toBe(`rgb(var(--${name}))`),
    );
  });

  it('sets every theme token to a brand colour or tint', () => {
    const css = read('src/styles/globals.css');
    const tokens = [...css.matchAll(/--([a-z-]+):\s*(\d+ \d+ \d+);/g)];
    expect(tokens.length).toBeGreaterThan(20);
    tokens.forEach(([, name, channels]) =>
      expect(allowed, `--${name}`).toContain(toHex(channels)),
    );
  });

  // Orange, teal and olive are too light for text on light backgrounds
  // (below 3:1): headline highlights use the .headline-highlight class,
  // which shows them in dark mode only
  // In dark mode, primary and link are teal: teal text on a translucent teal
  // or white fill falls below 4.5:1, so such elements use text-foreground
  it('keeps teal text off translucent teal and white fills', () => {
    const fill =
      /(?:^|\s)(?:[\w-]+:)*(?:bg|from|via|to)-(?:primary|link|brand-teal|white)\/[\d.[\]]+/;
    const tealText = /(?:^|\s)(?:[\w-]+:)*text-(?:primary|link)(?=\s|$)/;
    sources(src).forEach((file) => {
      const text = readFileSync(file, 'utf8');
      [...text.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)]
        .map(([, , classes]) => classes)
        .filter((classes) => fill.test(classes) && tealText.test(classes))
        .forEach((classes) =>
          expect.fail(`${relative(root, file)}: ${classes}`),
        );
    });
  });

  // Muted text on a muted fill has 5.5:1 in light mode; any opacity on the
  // text takes it below 4.5:1 (at 90 %: 4.49:1)
  it('keeps muted text on muted fills opaque', () => {
    const fill = /(?:^|\s)(?:[\w-]+:)*bg-(?:muted|secondary|accent)(?=\s|$)/;
    const fadedText = /(?:^|\s)(?:[\w-]+:)*text-muted-foreground\/[\d.[\]]+/;
    sources(src).forEach((file) => {
      const text = readFileSync(file, 'utf8');
      [...text.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)]
        .map(([, , classes]) => classes)
        .filter((classes) => fill.test(classes) && fadedText.test(classes))
        .forEach((classes) =>
          expect.fail(`${relative(root, file)}: ${classes}`),
        );
    });
  });

  it('keeps the bright colours out of gradient text', () => {
    sources(src).forEach((file) =>
      expect(readFileSync(file, 'utf8'), relative(root, file)).not.toMatch(
        /bg-clip-text/,
      ),
    );
    const css = read('src/styles/globals.css');
    expect(css).toMatch(/\.headline-highlight\s*{/);
    expect(css).toMatch(/\.dark \.headline-highlight\s*{/);
  });

  it('uses no other colours in the source files', () => {
    const files = sources(src);
    expect(files.length).toBeGreaterThan(20);
    files.forEach((file) => {
      const text = readFileSync(file, 'utf8');
      const name = relative(root, file);
      expect(
        (text.match(TAILWIND_PALETTE) ?? []).filter(
          (match) => !(match === 'text-black' && name === BLACK_ICON),
        ),
        name,
      ).toEqual([]);
      // Colour literals: brand colours only, as hex or rgb()/rgba() (any
      // opacity); short hex codes with a letter (#fff; "#123" is an issue)
      (
        text.match(/#[0-9a-fA-F]{6}\b|#(?=[0-9]*[a-fA-F])[0-9a-fA-F]{3}\b/g) ??
        []
      )
        .map((hex) =>
          hex.length === 4
            ? `#${[...hex.slice(1)].map((c) => c + c).join('')}`
            : hex,
        )
        .forEach((hex) =>
          expect(allowed, `${name}: ${hex}`).toContain(hex.toUpperCase()),
        );
      [...text.matchAll(/rgba?\(\s*(\d+)[\s,_]+(\d+)[\s,_]+(\d+)/g)].forEach(
        ([literal, ...channels]) =>
          expect(allowed, `${name}: ${literal}`).toContain(
            toHex(channels.join(' ')),
          ),
      );
      expect(text.match(/(?:hsla?|oklch)\(\s*[\d.]/g) ?? [], name).toEqual([]);
      // 0xRRGGBB literals (e.g. three.js colours): brand colours only
      [...text.matchAll(/\b0x([0-9a-fA-F]{6})\b/g)].forEach(([literal, hex]) =>
        expect(allowed, `${name}: ${literal}`).toContain(
          `#${hex.toUpperCase()}`,
        ),
      );
      // Named CSS colours as colour values, except white and black
      expect(text.match(NAMED_COLOUR) ?? [], name).toEqual([]);
    });
  });
});

// WCAG 2.2 contrast of the token pairs that the site uses together
type Rgb = [number, number, number];

const tokensOf = (block: string): Record<string, Rgb> =>
  Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(\d+) (\d+) (\d+);/g)].map(
      ([, name, ...channels]) => [name, channels.map(Number) as Rgb],
    ),
  );

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: Rgb, b: Rgb) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

// A colour with an opacity over a background, e.g. `bg-brand-teal/15`
const over = (colour: Rgb, alpha: number, background: Rgb): Rgb =>
  colour.map((channel, i) =>
    Math.round(channel * alpha + background[i] * (1 - alpha)),
  ) as Rgb;

const hexRgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

describe('Brand contrast', () => {
  const css = read('src/styles/globals.css');
  const light = tokensOf(/:root\s*{([^}]*)}/.exec(css)![1]);
  const dark = {
    ...light,
    ...tokensOf(/\.dark\s*{([^}]*)}/.exec(css)![1]),
  };

  // Text on its background: at least 4.5:1 (WCAG AA for normal text)
  const textPairs: [string, string][] = [
    ['foreground', 'background'],
    ['foreground', 'card'],
    ['heading', 'background'],
    ['heading', 'card'],
    ['card-foreground', 'card'],
    ['popover-foreground', 'popover'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'muted'],
    ['foreground', 'muted'],
    ['primary-foreground', 'primary'],
    ['secondary-foreground', 'secondary'],
    ['accent-foreground', 'accent'],
    ['link', 'background'],
    ['link', 'card'],
  ];

  describe.each([
    ['light', light],
    ['dark', dark],
  ] as const)('in %s mode', (_, tokens) => {
    it.each(textPairs)('%s on %s reaches 4.5:1', (text, background) => {
      expect(contrast(tokens[text], tokens[background])).toBeGreaterThanOrEqual(
        4.5,
      );
    });

    it.each(['background', 'card'])(
      'shows the focus ring on %s with at least 3:1',
      (background) => {
        expect(
          contrast(tokens.ring, tokens[background]),
        ).toBeGreaterThanOrEqual(3);
      },
    );

    // Badges and monograms: text-foreground on a brand colour with an
    // opacity, on a card (src/components/catalog/)
    it.each([
      ['teal', 0.15],
      ['orange', 0.15],
      ['olive', 0.2],
      ['royal', 0.1],
    ] as const)('keeps badge text readable on %s at %s', (name, alpha) => {
      const background = over(hexRgb(BRAND[name]), alpha, tokens.card);
      expect(contrast(tokens.foreground, background)).toBeGreaterThanOrEqual(
        4.5,
      );
    });

    // Muted fills (chips, avatars, hover states, the cookie banner's
    // buttons and category blocks) sit on cards and on the page, so they
    // must differ from both
    // At least 1.4:1, so that chips, placeholders and hover states show
    it.each(['muted', 'secondary', 'accent'])(
      'keeps %s fills visible on the page and on cards',
      (fill) => {
        ['background', 'card', 'popover'].forEach((surface) =>
          expect(
            contrast(tokens[fill], tokens[surface]),
            `${fill} vs ${surface}`,
          ).toBeGreaterThanOrEqual(1.4),
        );
      },
    );
  });

  // Outlined muted fills (chips, the cookie banner's secondary buttons and
  // category blocks) need a border that differs from the fill
  it('outlines muted fills in light mode', () => {
    ['muted', 'secondary', 'accent'].forEach((fill) =>
      expect(
        contrast(light.border, light[fill]),
        `border vs ${fill}`,
      ).toBeGreaterThanOrEqual(1.4),
    );
  });

  // Brand kit v1.1.0: paper for light content areas, tint for cards on paper
  it('puts tint cards on paper in light mode', () => {
    expect(light.background).toEqual(hexRgb(BRAND.paper));
    expect(light.card).toEqual(hexRgb(BRAND.tint));
    expect(light.popover).toEqual(hexRgb(BRAND.tint));
  });

  // The cookie banner takes the outline of its secondary buttons and
  // category blocks from their background unless it gets a border colour
  it('outlines the cookie banner buttons and category blocks', () => {
    const banner = /html #cc-main\s*{([^}]*)}/.exec(css)![1];
    expect(banner).toMatch(
      /--cc-btn-secondary-border-color:\s*rgb\(var\(--border\)\)/,
    );
    expect(banner).toMatch(
      /--cc-cookie-category-block-border:\s*rgb\(var\(--border\)\)/,
    );
  });
});

describe('Brand font', () => {
  const css = read('src/fonts/lato/lato.css');
  // The weights and styles of the @font-face rules
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(
    ([, body]) => ({
      weight: /font-weight:\s*(\d+)/.exec(body)![1],
      style: /font-style:\s*(\w+)/.exec(body)![1],
      range: /unicode-range:\s*([^;]+);/.exec(body)![1].replace(/\s+/g, ''),
      files: [...body.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(
        ([, file]) => file,
      ),
    }),
  );

  it('sets Lato, the ELIXIR web font, as the sans-serif font', () => {
    expect(theme.get('font-sans')).toMatch(/^'Lato', .*\bsans-serif$/);
    // Lato and the code font only: no aliases such as the old `font-pop`, nor
    // Tailwind's own fonts
    expect(
      [...theme.keys()].filter((name) => /^font-(?!weight-)/.test(name)),
    ).toEqual(['font-*', 'font-sans', 'font-mono']);
    expect(theme.get('font-*')).toBe('initial');
  });

  it('serves Lato from the repository, without Google Fonts', () => {
    expect(read('src/app/layout.tsx')).toContain(
      "import '@/fonts/lato/lato.css';",
    );
    sources(src).forEach((file) =>
      expect(readFileSync(file, 'utf8'), file).not.toMatch(
        /next\/font\/google|fonts\.googleapis|fonts\.gstatic/,
      ),
    );
    expect(faces.length).toBeGreaterThan(0);
    faces.forEach(({ files }) => {
      expect(files.length).toBeGreaterThan(0);
      files.forEach((file) =>
        expect(existsSync(join(src, 'fonts/lato', file)), file).toBe(true),
      );
    });
  });

  it('ships the licence of the font files', () => {
    expect(read('src/fonts/lato/OFL.txt')).toContain(
      'SIL OPEN FONT LICENSE Version 1.1',
    );
  });

  it('loads regular and bold, with italics, for Latin and Latin Extended', () => {
    const loaded = new Set(
      faces.map(({ weight, style }) => `${weight} ${style}`),
    );
    [
      '400 normal',
      '400 italic',
      '700 normal',
      '700 italic',
      '900 normal',
    ].forEach((face) => expect(loaded).toContain(face));
    // Each weight and style once per subset
    expect(faces).toHaveLength(2 * loaded.size);
  });

  it('gives each subset its own file and range', () => {
    // The ranges of Fontsource's Latin and Latin Extended subsets
    const ranges = {
      latin: /^U\+0000-00FF,/,
      'latin-ext': /^U\+0100-02BA,/,
    };
    faces.forEach(({ weight, style, range, files }) => {
      const subset = Object.entries(ranges).find(([, pattern]) =>
        pattern.test(range),
      )?.[0];
      expect(subset, range).toBeDefined();
      expect(files).toEqual([`./lato-${subset}-${weight}-${style}.woff2`]);
    });
  });

  it('maps every font weight the site uses to a loaded one', () => {
    const weights = {
      ...themeOf('font-weight', themeIn('node_modules/tailwindcss/theme.css')),
      ...themeOf('font-weight'),
    } as Record<string, string>;
    const loaded = new Set(faces.map(({ weight }) => weight));
    const used = new Set(
      sources(src).flatMap((file) =>
        [
          ...readFileSync(file, 'utf8').matchAll(
            /\bfont-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b/g,
          ),
        ].map(([, name]) => name),
      ),
    );
    expect(used.size).toBeGreaterThan(2);
    used.forEach((name) =>
      expect(loaded, `font-${name}`).toContain(weights[name]),
    );
  });
});

// Lato's lower-case letters are shorter than those of most system fonts, so
// the small text sizes are about 7 % larger than Tailwind's (README, "Brand")
describe('Type scale', () => {
  // [font size, line height] of each class
  const sizes = Object.fromEntries(
    Object.entries(themeOf('text'))
      .filter(([name]) => !name.includes('--'))
      .map(([name, size]) => [
        name,
        [size, theme.get(`text-${name}--line-height`)!],
      ]),
  );
  const toPx = (rem: string) => parseFloat(rem) * 16;

  it('tunes the text sizes up to lg to Lato and keeps the larger ones', () => {
    // [font size, line height] in px, at the browser's default of 16 px
    const px = Object.fromEntries(
      Object.entries(sizes).map(([name, [size, lineHeight]]) => {
        // rem, so that the sizes follow the visitor's browser settings
        expect(size).toMatch(/^[\d.]+rem$/);
        expect(lineHeight).toMatch(/^[\d.]+rem$/);
        return [name, [toPx(size), toPx(lineHeight)]];
      }),
    );
    expect(px).toEqual({
      xs: [13, 18],
      sm: [15, 22],
      base: [17, 26],
      lg: [19, 28],
    });
  });

  it('measures the card texts and titles at their sizes', () => {
    expect(CARD_TEXT_PX).toBe(toPx(sizes.sm[0]));
    expect(CARD_TITLE_PX).toBe(toPx(sizes.lg[0]));
  });

  // Sizes written out in classes don't follow the scale: keep them few
  it('allows only these small sizes outside the scale', () => {
    const small = sources(src)
      .flatMap((file) => [
        ...readFileSync(file, 'utf8').matchAll(/text-\[([\d.]+)(px|rem)\]/g),
      ])
      .filter(([, size, unit]) => Number(size) * (unit === 'rem' ? 16 : 1) < 20)
      .map(([name]) => name);
    expect([...new Set(small)].sort()).toEqual([
      'text-[0.85rem]', // small buttons, between xs and sm
      'text-[11px]', // counts in the filter chips
      'text-[12px]', // tags, badges and small labels
    ]);
  });

  // The declarations of all rules for an element, so that a later rule that
  // overrides an earlier one fails the tests too
  const rules = (pattern: RegExp) =>
    [...read('src/styles/globals.css').matchAll(pattern)]
      .map(([, declarations]) => declarations)
      .join('\n');

  it('sets text without a size class at the size of text-base, with a line height that follows smaller sizes', () => {
    const body = rules(/(?<=^|[\s,])body\s*{([^}]*)}/g);
    expect(body.match(/font-size:/g)).toHaveLength(1);
    expect(body).toContain(`font-size: ${sizes.base[0]};`);
    // A fixed line height (as text-base sets) would be inherited by 12 px tags.
    expect(body).not.toMatch(/line-height|@apply[^;]*text-/);
  });

  it('sets the cookie dialog at the size of text-base', () => {
    const dialog = rules(/#cc-main\s*{([^}]*)}/g);
    expect(dialog.match(/font-size:/g)).toHaveLength(1);
    expect(dialog).toContain(`font-size: ${sizes.base[0]};`);
  });

  it('is stated in the README', () => {
    const readme = read('README.md').replace(/ +/g, ' ');
    Object.entries(sizes).forEach(([name, [size, lineHeight]]) => {
      expect(readme).toMatch(
        new RegExp(
          `\\| \`text-${name}\` \\|.*\\| ${toPx(size)} / ${toPx(lineHeight)} px \\|`,
        ),
      );
    });
  });
});

// Noto Sans Mono, the brand kit's font for code, served
// from the repository like Lato
describe('Brand code font', () => {
  const css = read('src/fonts/noto-sans-mono/noto-sans-mono.css');
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(
    ([, body]) => ({
      family: /font-family:\s*'([^']+)'/.exec(body)![1],
      weight: /font-weight:\s*(\d+)/.exec(body)![1],
      files: [...body.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(
        ([, file]) => file,
      ),
    }),
  );

  it('sets Noto Sans Mono as the mono font, for code and pre', () => {
    expect(theme.get('font-mono')).toMatch(/^'Noto Sans Mono', .*\bmonospace$/);
  });

  it('serves regular and bold Latin from the repository, with the licence', () => {
    expect(read('src/app/layout.tsx')).toContain(
      "import '@/fonts/noto-sans-mono/noto-sans-mono.css';",
    );
    expect(faces.map(({ weight }) => weight)).toEqual(['400', '700']);
    faces.forEach(({ family, weight, files }) => {
      expect(family).toBe('Noto Sans Mono');
      expect(files).toEqual([`./noto-sans-mono-latin-${weight}-normal.woff2`]);
      expect(
        existsSync(join(src, 'fonts/noto-sans-mono', files[0])),
        files[0],
      ).toBe(true);
    });
    expect(read('src/fonts/noto-sans-mono/OFL.txt')).toContain(
      'SIL OPEN FONT LICENSE Version 1.1',
    );
  });
});

describe('Brand logos', () => {
  const images = (baseSeo.openGraph?.images ?? []) as { url: string }[];
  const icons = baseSeo.icons as { url: string }[];

  it('uses the brand kit for link previews and icons', () => {
    [...images, ...icons].forEach(({ url }) => {
      const path = decodeURI(new URL(url, 'https://elixir-on.cloud').pathname);
      expect(path.startsWith(BRAND_KIT), url).toBe(true);
      expect(existsSync(join(root, 'public', path)), url).toBe(true);
    });
  });

  it('keeps no other version of the logo in public/', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const outside = files(join(root, 'public'))
      .map((file) => '/' + relative(join(root, 'public'), file))
      .filter((path) => !path.startsWith(BRAND_KIT));
    expect(
      outside.filter((path) =>
        /logo|elixir-cloud|on-cloud|favicon/i.test(path),
      ),
    ).toEqual([]);
  });

  it('shows only brand kit logos in the components', () => {
    const paths = sources(src).flatMap((file) =>
      // Paths of image files that name the logo
      (
        readFileSync(file, 'utf8').match(
          /["'`]\/[^"'`]*(?:On-Cloud|lockup|logomark|wordmark)[^"'`]*\.(?:png|svg|webp|ico)["'`]/gi,
        ) ?? []
      ).map((match) => match.slice(1, -1)),
    );
    expect(paths.length).toBeGreaterThan(0);
    paths.forEach((path) => {
      expect(path.startsWith(BRAND_KIT), path).toBe(true);
      expect(existsSync(join(root, 'public', path)), path).toBe(true);
    });
  });

  // Files as the release ZIP has them (logos/<format>/...), unchanged
  it('keeps the brand kit files with their licence', () => {
    const kit = join(root, 'public', BRAND_KIT);
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const logos = files(join(kit, 'logos')).map((file) => relative(kit, file));
    expect(logos.length).toBeGreaterThan(0);
    logos.forEach((file) =>
      expect(file).toMatch(
        /^logos\/(?:png\/\d+\/[a-z-]+\.png|ico\/[a-z-]+\.ico|svg\/[a-z-]+\.svg)$/,
      ),
    );
    expect(read(`public${BRAND_KIT}LicenseRef-ELIXIR-Trademark.txt`)).toMatch(
      /trademark/i,
    );
  });

  it('shows the day and night lockups of the brand kit in the README', () => {
    const sources = [
      ...read('README.md')
        .split('\n## ')[0]
        .matchAll(/(?:src|srcset)="([^"]+)"/g),
    ].map(([, path]) => path);
    expect(sources).toEqual([
      `public${BRAND_KIT}logos/png/256/lockup-night-trimmed.png`,
      `public${BRAND_KIT}logos/png/256/lockup-day-trimmed.png`,
    ]);
  });

  it('serves the logomark as /favicon.ico', async () => {
    const { default: nextConfig } = await import('../../next.config.js');
    const rewrites = (await nextConfig.rewrites?.()) as {
      source: string;
      destination: string;
    }[];
    const favicon = rewrites.find(({ source }) => source === '/favicon.ico');
    expect(favicon?.destination).toBe(
      `${BRAND_KIT}logos/ico/logomark-day-clearspace.ico`,
    );
    expect(existsSync(join(root, 'public', favicon!.destination))).toBe(true);
  });
});
