'use client';

import { useMemo } from 'react';
import {
  checkFilterIds,
  filterId,
  listingKey,
  matchesAny,
} from '@/lib/filters';
import {
  CLOUD_NATIVE,
  OWN_PRODUCTS,
  PARTNER_PRODUCTS,
  productFilters,
  sortProducts,
} from '@/lib/products';
import { CARD_COLUMNS } from '@/lib/card-text';
import { useHistoryState } from '@/lib/use-history-state';
import { useUrlFilters } from '@/lib/use-url-filters';
import {
  ButtonBar,
  Card,
  CardDescription,
  CardTags,
  CodeButton,
  ContactSection,
  DocsButton,
  ResourceHeader,
  Tag,
  ValuePoints,
} from './card';
import { LoadOnScroll } from './load-on-scroll';
import { EmptyState, FilterBar, matchesQuery } from './shared';
import type { Product } from './types';

function ProductCard({ product }: { product: Product }) {
  return (
    <Card id={product.id} layout="resource">
      <ResourceHeader
        badge={
          product.status && (
            <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-foreground">
              {product.status.split(';')[0]}
            </span>
          )
        }
        logo={product.logo}
        name={product.name}
        subtitle={product.tagline}
      />
      <CardDescription>{product.blurb}</CardDescription>
      <ValuePoints points={product.features} />
      <CardTags>
        {product.partner && <Tag tone="teal">Partner product</Tag>}
        {product.cloudNative && <Tag tone="olive">Cloud native</Tag>}
        {product.standards.map((standard) => (
          <Tag key={standard}>{standard}</Tag>
        ))}
        {product.license && <Tag tone="outline">{product.license}</Tag>}
      </CardTags>
      {/* Partner products live outside our GitHub organisation:
          "External" */}
      <ContactSection person={product.owner} role="Maintainer" />
      <ButtonBar
        contact={product.owner}
        primary={
          product.docsUrl && (
            <DocsButton name={product.name} primary url={product.docsUrl} />
          )
        }
      >
        {product.repoUrl && (
          <CodeButton name={product.name} url={product.repoUrl} />
        )}
      </ButtonBar>
    </Card>
  );
}

export function ProductCatalog({
  products: unsorted,
}: {
  products: Product[];
}) {
  const products = useMemo(() => sortProducts(unsorted), [unsorted]);
  const [query, setQuery] = useHistoryState('query', '');

  // Whose products and cloud native first, then the standards, the most
  // common first
  const options = useMemo(() => {
    const count = (label: string) =>
      products.filter((product) => productFilters(product).includes(label))
        .length;
    const standards = Array.from(
      new Set(products.flatMap((product) => product.standards)),
    ).sort((a, b) => count(b) - count(a));
    return checkFilterIds(
      [OWN_PRODUCTS, PARTNER_PRODUCTS, CLOUD_NATIVE, ...standards].map(
        (label) => ({ value: filterId(label), label, count: count(label) }),
      ),
    );
  }, [products]);
  const ids = useMemo(() => options.map((option) => option.value), [options]);
  const { selected, toggle, clear } = useUrlFilters(ids);

  const filtered = useMemo(
    () =>
      products.filter(
        (product) =>
          matchesAny(selected, productFilters(product).map(filterId)) &&
          matchesQuery(query, [
            product.name,
            product.tagline,
            product.blurb,
            ...product.tags,
          ]),
      ),
    [products, query, selected],
  );

  return (
    <>
      <FilterBar
        noun="products"
        onClear={clear}
        onQueryChange={setQuery}
        onToggle={toggle}
        options={options}
        placeholder="Search products, e.g. TES, Kubernetes"
        query={query}
        resultCount={filtered.length}
        selected={selected}
      />
      {filtered.length ? (
        <LoadOnScroll
          columns={CARD_COLUMNS.products}
          noun="products"
          resetKey={listingKey(query, selected)}
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </LoadOnScroll>
      ) : (
        <EmptyState
          onReset={() => {
            setQuery('');
            clear();
          }}
        />
      )}
    </>
  );
}
