'use client';

import { useMemo } from 'react';
import { Award, HeartHandshake, Search, X } from 'lucide-react';

import { CARD_COLUMNS } from '@/lib/card-text';
import { FundingCard } from '@/components/catalog/funding-card';
import { LoadOnScroll } from '@/components/catalog/load-on-scroll';
import { FilterChips } from '@/components/catalog/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatedGridPattern } from '@/components/ui/animated-grid-pattern';
import {
  checkFilterIds,
  filterId,
  listingKey,
  matchesAny,
} from '@/lib/filters';
import { ELIXIR, grants, GSOC, PROGRAMMES } from '@/lib/funding';
import { useHistoryState } from '@/lib/use-history-state';
import { useUrlFilters } from '@/lib/use-url-filters';
import { cn } from '@/lib/utils';

// One filter per programme, in the order of PROGRAMMES
const categoryOptions = checkFilterIds(
  PROGRAMMES.map(({ name }) => ({
    value: filterId(name),
    label: name,
    count: grants.filter((grant) => grant.category === name).length,
  })),
);
const categoryIds = categoryOptions.map((option) => option.value);

export default function FundingPage() {
  const [query, setQuery] = useHistoryState('query', '');
  const { selected, toggle, clear } = useUrlFilters(categoryIds);

  // Filter logic
  const filteredGrants = useMemo(() => {
    const q = query.trim().toLowerCase();

    return grants.filter((item) => {
      const matchesSearch =
        !q ||
        // All texts of the card
        [
          item.project,
          item.title ?? '',
          item.description ?? '',
          item.category,
          item.funder,
          item.grantNumber ?? '',
          item.formattedDuration,
          item.acknowledgement?.text ?? '',
          ...item.recipients,
          ...(item.links ?? []).map(({ label }) => label),
        ].some((text) => text.toLowerCase().includes(q));

      return matchesSearch && matchesAny(selected, [filterId(item.category)]);
    });
  }, [query, selected]);

  // Stat metrics
  const gsocCount = grants.filter((g) => g.category === GSOC).length;
  const elixirCount = grants.filter((g) => g.category === ELIXIR).length;

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* Dynamic Background Pattern */}
      <AnimatedGridPattern
        className={cn(
          '[mask-image:radial-gradient(520px_circle_at_center,white,transparent)]',
          'inset-x-0 inset-y-[-30%] h-[200%] skew-y-12',
        )}
        duration={3}
        maxOpacity={0.4}
        numSquares={30}
        repeatDelay={1}
      />

      {/* Hero Header */}
      <section className="relative border-b">
        <div className="mx-auto mt-24 max-w-7xl rounded-[16px] border border-border bg-card/85 px-6 pb-14 pt-20 shadow-[0_8px_32px_0_rgba(2,52,82,0.2)] lg:px-8 lg:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              className="mb-5 rounded-full border px-4 py-1.5 text-xs font-medium shadow-xs"
              variant="secondary"
            >
              <HeartHandshake className="mr-1.5 h-3.5 w-3.5 text-primary" />
              Sponsors & Grants
            </Badge>

            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
              Gratitude to our
              <span className="headline-highlight ml-2 font-extrabold">
                funders.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
              We are immensely grateful to the organizations and grant programs
              that empower our research, software ecosystem, and open-source
              contributors.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 rounded-2xl border bg-card/70 p-1 shadow-xs *:not-first:border-l">
            <Stat label="Total grants" value={grants.length} />
            <Stat label="ELIXIR grants" value={elixirCount} />
            <Stat label="GSoC projects" value={gsocCount} />
          </div>
        </div>
      </section>

      {/* Directory Section */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        {/* Controls Header */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Supported Initiatives
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Showing {filteredGrants.length} of {grants.length} project grants.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-80 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-10 rounded-xl pl-9 pr-9"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search project, recipient, or funder..."
                value={query}
              />
              {query && (
                <button
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  onClick={() => setQuery('')}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category filters */}
            <FilterChips
              onClear={clear}
              onToggle={toggle}
              options={categoryOptions}
              selected={selected}
            />
          </div>
        </div>

        {/* Funding Cards Grid */}
        <LoadOnScroll
          columns={CARD_COLUMNS.funding}
          empty={
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed bg-muted/20 px-6 text-center">
              <div className="mb-4 rounded-2xl border bg-card p-4 shadow-xs">
                <Award className="h-7 w-7 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">
                No grants matching criteria
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Try adjusting your search query or selecting a different
                category.
              </p>
              <Button
                className="mt-5 rounded-xl"
                onClick={() => {
                  setQuery('');
                  clear();
                }}
                variant="outline"
              >
                Reset filters
              </Button>
            </div>
          }
          noun="grants"
          resetKey={listingKey(query, selected)}
        >
          {filteredGrants.map((item) => (
            <FundingCard grant={item} key={item.id} />
          ))}
        </LoadOnScroll>
      </section>
    </main>
  );
}

/* Helper Components */

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="px-3 py-4 text-center sm:px-6" data-testid="stat">
      <div className="text-xl font-bold tracking-tight sm:text-2xl">
        {value}
      </div>
      <div className="mt-1 text-[12px] text-muted-foreground sm:text-xs">
        {label}
      </div>
    </div>
  );
}
