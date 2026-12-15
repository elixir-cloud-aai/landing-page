import { describe, expect, it } from 'vitest';
import type {
  ElixirNode,
  Product,
  Service,
  Standard,
} from '@/components/catalog/types';
import { type CardColumns, cardTextProblems } from '@/lib/card-text';
import { operatorOf } from '@/lib/nodes';
import { CORE_SERVICE_IDS } from '@/lib/site';
import nodesData from './nodes.json';
import productsData from './product.json';
import servicesData from './services.json';
import standardsData from './standards.json';

// The texts of the cards fit their sections at common laptop widths (1366
// and 1440 px), so that the cards of a row stay compact and line up: the
// limits are in src/lib/card-text.ts, the columns are those of each page's
// CardGrid.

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
  ['Toolkit products', 3, products],
  ['core services', 2, coreServices],
  ['AAAI standards', 2, standards],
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
