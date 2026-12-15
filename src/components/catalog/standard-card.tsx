'use client';

import { useMemo } from 'react';
import { FileText } from 'lucide-react';
import {
  checkFilterIds,
  filterId,
  listingKey,
  matchesAny,
} from '@/lib/filters';
import { CARD_COLUMNS } from '@/lib/card-text';
import { useHistoryState } from '@/lib/use-history-state';
import { useUrlFilters } from '@/lib/use-url-filters';
import {
  ActionButton,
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
import type { Standard } from './types';

// What a standard does: these tags come first among the filters, in this
// order; the others (who publishes it) follow, the most common first
export const STANDARD_PURPOSES = [
  'Authentication',
  'Authorisation',
  'Tokens',
] as const;

/** A standard of the Trust page: the Resource layout */
export function StandardCard({ standard }: { standard: Standard }) {
  return (
    <Card id={standard.id} layout="resource">
      <ResourceHeader
        logo={standard.logo}
        name={standard.name}
        subtitle={standard.tagline}
      />
      <CardDescription>{standard.blurb}</CardDescription>
      <ValuePoints points={standard.features} />
      <CardTags>
        {standard.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </CardTags>
      {/* Standards of others: "External" */}
      <ContactSection person={standard.contact} role="Editor" />
      <ButtonBar
        contact={standard.contact}
        primary={
          <ActionButton
            href={standard.specUrl}
            icon={<FileText className="h-4 w-4" />}
          >
            Open standard
          </ActionButton>
        }
      >
        {standard.docsUrl && (
          <DocsButton name={standard.name} url={standard.docsUrl} />
        )}
        {standard.repoUrl && (
          <CodeButton name={standard.name} url={standard.repoUrl} />
        )}
      </ButtonBar>
    </Card>
  );
}

/** The filter options of the standards: purposes first, then by count */
export function standardFilterOptions(standards: Standard[]) {
  const count = (tag: string) =>
    standards.filter((standard) => standard.tags.includes(tag)).length;
  const purposes: readonly string[] = STANDARD_PURPOSES;
  const others = Array.from(new Set(standards.flatMap((s) => s.tags)))
    .filter((tag) => !purposes.includes(tag))
    .sort((a, b) => count(b) - count(a) || a.localeCompare(b, 'en'));
  return checkFilterIds(
    [...purposes.filter((tag) => count(tag) > 0), ...others].map((label) => ({
      value: filterId(label),
      label,
      count: count(label),
    })),
  );
}

/** The AAAI standards with search and tag filters, as the Toolkit */
export function StandardCatalog({ standards }: { standards: Standard[] }) {
  const [query, setQuery] = useHistoryState('query', '');
  const options = useMemo(() => standardFilterOptions(standards), [standards]);
  const ids = useMemo(() => options.map((option) => option.value), [options]);
  const { selected, toggle, clear } = useUrlFilters(ids);

  const filtered = useMemo(
    () =>
      standards.filter(
        (standard) =>
          matchesAny(selected, standard.tags.map(filterId)) &&
          matchesQuery(query, [
            standard.name,
            standard.tagline,
            standard.blurb,
            ...standard.tags,
          ]),
      ),
    [standards, query, selected],
  );

  return (
    <>
      <FilterBar
        noun="standards"
        onClear={clear}
        onQueryChange={setQuery}
        onToggle={toggle}
        options={options}
        placeholder="Search standards, e.g. OAuth, tokens"
        query={query}
        resultCount={filtered.length}
        selected={selected}
      />
      {filtered.length ? (
        // Two columns, as the core services of the Testbed page: three would
        // wrap the buttons of cards with Docs, Code and "Open standard"
        <LoadOnScroll
          columns={CARD_COLUMNS.standards}
          noun="standards"
          resetKey={listingKey(query, selected)}
        >
          {filtered.map((standard) => (
            <StandardCard key={standard.id} standard={standard} />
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
