import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import baseSeo, { logo } from './base-seo';

const icons = baseSeo.icons as { rel: string; url: string }[];
const inPublic = (url: string) =>
  existsSync(join(process.cwd(), 'public', decodeURI(url)));

describe('Favicon', () => {
  it('is the colour logomark of the logo pack, served from public/', () => {
    const icon = icons.find((entry) => entry.rel === 'icon')!;
    expect(icon.url).toBe(
      '/ELIXIR%20On-Cloud%20Logo%20Pack/On-Cloud_logomark_FULL%20COLOUR%20RGB.png',
    );
    expect(inPublic(icon.url)).toBe(true);
  });

  it('is the negative logomark on home screens', () => {
    const icon = icons.find((entry) => entry.rel === 'apple-touch-icon')!;
    expect(icon.url).toBe(logo('On-Cloud_logomark_MONO.png'));
    expect(inPublic(icon.url)).toBe(true);
  });
});

describe('Link previews', () => {
  it('show the ELIXIR | On-Cloud lockup of the logo pack', () => {
    const [image] = baseSeo.openGraph!.images as {
      url: string;
      width: number;
      height: number;
    }[];
    expect(image.url).toBe(logo('On-Cloud_LockUp.png'));
    expect(inPublic(image.url)).toBe(true);
    expect([image.width, image.height]).toEqual([4036, 1135]);
  });
});
