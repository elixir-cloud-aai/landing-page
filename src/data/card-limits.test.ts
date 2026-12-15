import { describe, expect, it } from 'vitest';
import type {
  ElixirNode,
  Product,
  Service,
  Standard,
} from '@/components/catalog/types';
import {
  CARD_COLUMNS,
  CARD_LIMITS,
  CARD_TITLE_PX,
  type CardColumns,
  cardTextProblems,
  cardTextWidths,
  lineCount,
  textWidth,
} from '@/lib/card-text';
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
      expect(textWidth(grantTitle(grant), CARD_TITLE_PX)).toBeLessThan(width);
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
