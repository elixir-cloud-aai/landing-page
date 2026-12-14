import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import baseSeo, { brandFile } from './base-seo';

const icons = baseSeo.icons as { rel: string; url: string; sizes?: string }[];
const inPublic = (url: string) =>
  existsSync(join(process.cwd(), 'public', decodeURI(url)));

describe('Favicon', () => {
  it('is the logomark ICO of the brand kit, served from public/', () => {
    const icon = icons.find((entry) => entry.rel === 'icon')!;
    expect(icon.url).toBe('/brand/logos/ico/logomark-day-clearspace.ico');
    expect(icon.sizes).toBe('16x16 32x32 48x48 64x64 128x128 256x256');
    expect(inPublic(icon.url)).toBe(true);
  });

  it('is the night logomark on home screens', () => {
    const icon = icons.find((entry) => entry.rel === 'apple-touch-icon')!;
    expect(icon.url).toBe(
      brandFile('logos/png/256/logomark-night-clearspace.png'),
    );
    expect(inPublic(icon.url)).toBe(true);
  });
});

describe('Link previews', () => {
  it('show the ELIXIR | On-Cloud lockup of the brand kit', () => {
    const [image] = baseSeo.openGraph!.images as {
      url: string;
      width: number;
      height: number;
    }[];
    expect(image.url).toBe(
      brandFile('logos/png/1024/lockup-day-clearspace.png'),
    );
    expect(inPublic(image.url)).toBe(true);
    expect([image.width, image.height]).toEqual([2615, 1024]);
  });
});
