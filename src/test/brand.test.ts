import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BRAND, tint, TINT_LEVELS } from '@/lib/brand';
import baseSeo from '@/seo/base-seo';
import defaultTheme from 'tailwindcss/defaultTheme';
import tailwindConfig from '../../tailwind.config';

// Checks that the site follows the ELIXIR brand (ELIXIR Brand Guidelines
// 2025, which apply to ELIXIR Commissioned Services): the brand colours only,
// Lato as the web font, and the official ELIXIR On-Cloud logo pack only.

const root = resolve(__dirname, '../..');
const src = join(root, 'src');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const LOGO_PACK = '/ELIXIR On-Cloud Logo Pack/';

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

  it('mixes tints with white', () => {
    expect(tint('#000000', 0.5)).toBe('#808080');
    expect(tint(BRAND.royal, 1)).toBe('#023452');
    expect(tint(BRAND.royal, 0)).toBe('#FFFFFF');
  });

  it('gives Tailwind only the brand colours and the theme tokens', () => {
    const colors = tailwindConfig.theme?.colors as Record<string, unknown>;
    // `theme.colors`, not `theme.extend.colors`: Tailwind's palette is gone
    expect(tailwindConfig.theme?.extend).not.toHaveProperty('colors');
    expect(colors.brand).toEqual(BRAND);
    const literals = JSON.stringify(colors).match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    literals.forEach((hex) => expect(allowed).toContain(hex.toUpperCase()));
  });

  it('sets every theme token to a brand colour or tint', () => {
    const css = read('src/styles/globals.css');
    const tokens = [...css.matchAll(/--([a-z-]+):\s*(\d+ \d+ \d+);/g)];
    expect(tokens.length).toBeGreaterThan(20);
    tokens.forEach(([, name, channels]) =>
      expect(allowed, `--${name}`).toContain(toHex(channels)),
    );
  });

  it('uses no other colours in the source files', () => {
    const files = sources(src);
    expect(files.length).toBeGreaterThan(20);
    files.forEach((file) => {
      const text = readFileSync(file, 'utf8');
      const name = relative(root, file);
      expect(text.match(TAILWIND_PALETTE) ?? [], name).toEqual([]);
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
    });
  });
});

describe('Brand font', () => {
  const css = read('src/fonts/lato/lato.css');
  // The weights and styles of the @font-face rules
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(
    ([, body]) => ({
      weight: /font-weight:\s*(\d+)/.exec(body)![1],
      style: /font-style:\s*(\w+)/.exec(body)![1],
      files: [...body.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(
        ([, file]) => file,
      ),
    }),
  );

  it('sets Lato, the ELIXIR web font, as the sans-serif font', () => {
    const fonts = tailwindConfig.theme?.extend?.fontFamily as Record<
      string,
      string[]
    >;
    expect(fonts.sans[0]).toBe('Lato');
    // One family only: no aliases such as the old `font-pop`
    expect(Object.keys(fonts)).toEqual(['sans']);
    expect(JSON.stringify(tailwindConfig)).not.toContain('Inter');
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

  it('maps every font weight the site uses to a loaded one', () => {
    const weights = {
      ...defaultTheme.fontWeight,
      ...(tailwindConfig.theme?.extend?.fontWeight as Record<string, string>),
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

describe('Brand logos', () => {
  const images = (baseSeo.openGraph?.images ?? []) as { url: string }[];
  const icons = baseSeo.icons as { url: string }[];

  it('uses the logo pack for link previews and icons', () => {
    [...images, ...icons].forEach(({ url }) => {
      const path = decodeURI(new URL(url, 'https://elixir-on.cloud').pathname);
      expect(path.startsWith(LOGO_PACK), url).toBe(true);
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
      .filter((path) => !path.startsWith(LOGO_PACK));
    expect(
      outside.filter((path) =>
        /logo|elixir-cloud|on-cloud|favicon/i.test(path),
      ),
    ).toEqual([]);
  });

  it('shows only logo pack files in the components', () => {
    sources(src).forEach((file) => {
      const text = readFileSync(file, 'utf8');
      // Paths of image files that name the logo
      (
        text.match(/["'`]\/[^"'`]*On-Cloud[^"'`]*\.(?:png|svg|webp)["'`]/g) ??
        []
      )
        .map((match) => match.slice(1, -1))
        .forEach((path) => expect(path.startsWith(LOGO_PACK), path).toBe(true));
    });
  });
});
