import { describe, expect, it } from 'vitest';
import type {
  ElixirNode,
  Product,
  Service,
  Standard,
} from '@/components/catalog/types';
import {
  CARD_COLUMNS,
  CARD_LAYOUT,
  CARD_LIMITS,
  CARD_TAGS,
  type CardColumns,
  cardTextProblems,
  cardTextWidths,
  lineCount,
  SAFETY,
  textWidth,
  titleWidth,
  visibleTagCount,
} from '@/lib/card-text';
import {
  contributors,
  LEADS,
  NODE_FLAGS,
  OTHER_AFFILIATIONS,
  tags,
} from '@/lib/contributors';
import { grants, grantTitle } from '@/lib/funding';
import { operatorOf } from '@/lib/nodes';
import { CORE_SERVICE_IDS } from '@/lib/site';
import nodesData from './nodes.json';
import productsData from './product.json';
import servicesData from './services.json';
import standardsData from './standards.json';

// The texts of the cards fit their sections at common laptop widths (1366
// and 1440 px), so that the cards of a row stay compact and line up: the
// limits and the columns of each page (CARD_COLUMNS) are in
// src/lib/card-text.ts.

const products = productsData.products as Product[];
const services = servicesData.services as Service[];
const standards = standardsData.standards as Standard[];
const nodes = nodesData.nodes as ElixirNode[];
const coreServices = CORE_SERVICE_IDS.map((id) =>
  services.find((service) => service.id === id)!,
);

const cases: [
  string,
  CardColumns,
  { id: string; tagline: string; blurb: string; features: string[] }[],
][] = [
  ['Toolkit products', CARD_COLUMNS.products, products],
  ['core services', CARD_COLUMNS.coreServices, coreServices],
  ['AAAI standards', CARD_COLUMNS.standards, standards],
];

describe.each(cases)('cards of the %s', (_, columns, items) => {
  it.each(items.map((item) => [item.id, item] as const))(
    '%s keeps to the length limits',
    (__, item) => {
      expect(
        cardTextProblems(
          {
            tagline: item.tagline,
            description: item.blurb,
            points: item.features,
          },
          columns,
        ),
      ).toEqual([]);
    },
  );
});

// Core service cards show their operator (the Node that runs them) and one
// service owner
describe('core services', () => {
  it.each(coreServices.map((service) => [service.id, service] as const))(
    '%s has one operating Node and one service owner',
    (_, service) => {
      expect(service).toBeDefined();
      expect(service.nodes).toHaveLength(1);
      expect(operatorOf(service, nodes)?.institute).toBeTruthy();
      expect(service.owners).toHaveLength(1);
    },
  );
});

// Grants: title and period in one line next to the logo, the description,
// where there is one, as on the other cards
describe('cards of the grants', () => {
  it.each(grants.map((grant) => [grant.id, grant] as const))(
    '%s keeps its title and period to one line',
    (_, grant) => {
      const width = cardTextWidths(CARD_COLUMNS.funding).largeHeader;
      // One short line, whose width was measured: no extra margin
      expect(titleWidth(grantTitle(grant))).toBeLessThan(width / SAFETY);
      expect(textWidth(grant.formattedDuration)).toBeLessThan(width);
    },
  );

  it('write all periods in the same form, matching the dates', () => {
    const long = (date: string) =>
      new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
    grants.forEach((grant) =>
      expect(grant.formattedDuration).toBe(
        `${long(grant.startDate)} - ${long(grant.endDate)}`,
      ),
    );
  });

  it('keep their descriptions to the line limit', () => {
    const width = cardTextWidths(CARD_COLUMNS.funding).description;
    grants.forEach(({ id, description }) => {
      if (description) {
        expect(lineCount(description, width), id).toBeLessThanOrEqual(
          CARD_LIMITS.descriptionLines,
        );
      }
    });
  });
});

// Contributors: every collapsed card has the same height, which needs one line
// each for the name and the affiliation, and the tags in the lines reserved
describe('cards of the contributors', () => {
  // Next to the photo, at a window of 390 px (one column, 24 px margins)
  const beside =
    390 -
    2 * 24 -
    2 * CARD_LAYOUT.border -
    2 * CARD_LAYOUT.padding -
    CARD_LAYOUT.logo;

  // Luxembourg has no contributor yet, but one of the longest names
  it.each([...Object.keys(NODE_FLAGS), 'ELIXIR Luxembourg'])(
    'fit "%s" with its flag on one line',
    (node) => {
      // Flag of 18 px, gap of 6 px
      expect(textWidth(node) + 18 + 6).toBeLessThan(beside);
    },
  );

  it.each(OTHER_AFFILIATIONS)('fit "%s" on one line', (label) => {
    expect(textWidth(label)).toBeLessThan(beside);
  });

  it('fit every name on one line', () => {
    contributors.forEach(({ name }) =>
      expect(titleWidth(name), name).toBeLessThan(beside),
    );
  });

  it('show all tags of most people, and always "Active" and "Lead"', () => {
    const cut = contributors.filter(
      (person) => visibleTagCount(tags(person), 'narrow') < tags(person).length,
    );
    expect(cut.length).toBeLessThan(contributors.length / 10);
    cut
      .filter(({ name }) => LEADS.includes(name))
      .forEach((person) =>
        expect(visibleTagCount(tags(person), 'narrow')).toBeGreaterThanOrEqual(
          2,
        ),
      );
  });

  it('show no fewer tags in wider cards', () => {
    expect(CARD_TAGS.wide).toBeGreaterThan(CARD_TAGS.narrow);
    contributors.forEach((person) =>
      expect(
        visibleTagCount(tags(person), 'wide'),
        person.name,
      ).toBeGreaterThanOrEqual(visibleTagCount(tags(person), 'narrow')),
    );
  });

  it.each(['narrow', 'wide'] as const)('fill the lines of %s cards', (kind) => {
    const { px, padding, gap, more } = CARD_TAGS;
    const width = CARD_TAGS[kind];
    const count = (...texts: string[]) => visibleTagCount(texts, kind);
    // A tag of the given width
    const tag = (target: number) => {
      const letter = textWidth('n', px);
      return 'n'.repeat(Math.floor((target - padding) / letter));
    };
    const wide = tag(width - gap - more);
    const full = tag(width);
    expect(count()).toBe(0);
    expect(count(full, full)).toBe(2);
    // Two lines, but the button needs room on the second
    expect(count(full, full, full)).toBe(1);
    expect(count(full, wide, full)).toBe(2);
    // One tag always shows, however long
    expect(count(full + full, full, full)).toBe(1);
  });
});
