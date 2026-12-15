import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STANDARD_PURPOSES } from '@/components/catalog/standard-card';
import type { Standard } from '@/components/catalog/types';
import standardsData from './standards.json';

// The AAAI standards of the Trust page (Resource cards)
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
      // Lengths: src/data/card-limits.test.ts
      expect(standard.tagline).toBeTruthy();
      expect(standard.blurb).toBeTruthy();
      expect(standard.tags.length).toBeGreaterThan(0);
      expect(new Set(standard.tags).size).toBe(standard.tags.length);
      if (standard.contact) {
        expect(standard.contact.name).toBeTruthy();
        if (standard.contact.image) {
          expect(
            existsSync(join(process.cwd(), 'public', standard.contact.image)),
          ).toBe(true);
        }
      }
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

// Our own standard names its maintainer; the others are "External"
it('names uniqueg as the contact of tes-authzen only', () => {
  expect(
    standards
      .filter((standard) => standard.contact)
      .map((standard) => [standard.id, standard.contact!.name]),
  ).toEqual([['tes-authzen', 'Alex Kanitz']]);
});

// Every standard has a purpose tag, which the filters list first
it('tags every standard with what it does', () => {
  standards.forEach((standard) =>
    expect(
      standard.tags.some((tag) =>
        (STANDARD_PURPOSES as readonly string[]).includes(tag),
      ),
      standard.id,
    ).toBe(true),
  );
});
