import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Standard } from '@/components/catalog/types';
import standardsData from './standards.json';

// The AAAI standards of the Trust page, shown in the design of the core
// service cards of the Testbed page
const standards = standardsData.standards as Standard[];

const https = (url: string) => new URL(url).protocol === 'https:';

describe('standards.json', () => {
  it('has unique ids and names', () => {
    const ids = standards.map((standard) => standard.id);
    const names = standards.map((standard) => standard.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(standards.map((s) => [s.name, s] as const))(
    '%s is complete',
    (_, standard) => {
      expect(standard.id).toMatch(/^[a-z0-9-]+$/);
      // One line: short, no line breaks
      expect(standard.tagline).toBeTruthy();
      expect(standard.tagline).not.toMatch(/\n/);
      expect(standard.tagline.length).toBeLessThanOrEqual(60);
      expect(standard.blurb).toBeTruthy();
      // The card shows up to three points
      expect(standard.features.length).toBeGreaterThan(0);
      expect(standard.features.length).toBeLessThanOrEqual(3);
      expect(https(standard.specUrl)).toBe(true);
      if (standard.repoUrl) {
        expect(https(standard.repoUrl)).toBe(true);
      }
      if (standard.docsUrl) {
        expect(https(standard.docsUrl)).toBe(true);
      }
      if (standard.logo) {
        expect(existsSync(join(process.cwd(), 'public', standard.logo))).toBe(
          true,
        );
      }
    },
  );
});
