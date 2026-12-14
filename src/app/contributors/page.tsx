'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Globe,
  LayoutGrid,
  List,
  Mail,
  Search,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { FilterChips } from '@/components/catalog/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { checkFilterIds, matchesAny } from '@/lib/filters';
import { useUrlFilters } from '@/lib/use-url-filters';

import {
  affiliation,
  type Contributor,
  emailAddress,
  isELIXIR,
  isExternal,
  isGSoC,
  isLead,
  isOSS,
  nodesRepresented,
  contributors as people,
  roles as rolesOf,
} from '@/lib/contributors';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { AnimatedGridPattern } from '@/components/ui/animated-grid-pattern';
import { cn } from 'cn';
import Globe3D from '@/components/ui/globe-lazy';
import { contributorMarkers } from '@/lib/contributor-markers';
import Image from 'next/image';

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// The filters, in display order: affiliations, then roles
const filters = [
  {
    value: 'elixir',
    label: 'ELIXIR',
    test: isELIXIR,
  },
  { value: 'oss', label: 'OSS', test: isOSS },
  { value: 'external', label: 'External', test: isExternal },
  { value: 'gsoc', label: 'GSoC', test: isGSoC },
  { value: 'lead', label: 'Lead', test: isLead },
];

// The filters a contributor matches
function filterIds(person: Contributor) {
  return filters
    .filter((filter) => filter.test(person))
    .map((filter) => filter.value);
}

const ossCount = people.filter(isOSS).length;
const nodeCount = nodesRepresented(people).length;

const filterOptions = checkFilterIds(
  filters.map(({ value, label, test }) => ({
    value,
    label,
    count: people.filter(test).length,
  })),
);
const filterOptionIds = filterOptions.map((option) => option.value);

export default function ContributorsPage() {
  const [query, setQuery] = useState('');
  const { selected, toggle, clear } = useUrlFilters(filterOptionIds);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return people.filter((person) => {
      const matchesSearch =
        !q ||
        person.name.toLowerCase().includes(q) ||
        person.roles?.some((role) => role.toLowerCase().includes(q));

      return matchesSearch && matchesAny(selected, filterIds(person));
    });
  }, [query, selected]);
  const [highlightedContributor, setHighlightedContributor] = useState<
    string | null
  >(null);
  const INITIAL_COUNT = 20;
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  // Reset visible count when query or filter changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting on change; a refactor would change behaviour
    setVisibleCount(INITIAL_COUNT);
  }, [query, selected]);

  // Paginated slice
  const visibleContributors = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  return (
    <main className="min-h-screen overflow-hidden bg-background dark:text-white">
      <AnimatedGridPattern
        className={cn(
          '[mask-image:radial-gradient(520px_circle_at_center,white,transparent)]',
          'inset-x-0 inset-y-[-30%] h-[200%] skew-y-12',
        )}
        duration={3}
        maxOpacity={0.5}
        numSquares={30}
        repeatDelay={1}
      />
      {/* Ambient background */}
      {/* <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-18rem] h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-[-12rem] top-[35%] h-[28rem] w-[28rem] rounded-full bg-brand-teal/10 blur-3xl" />
        <div className="absolute bottom-[-15rem] left-[-10rem] h-[30rem] w-[30rem] rounded-full bg-brand-orange/10 blur-3xl" />
      </div> */}

      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
            {/* LEFT — Content */}
            <div className="relative z-10 max-w-xl">
              {/* Badge */}
              <Badge
                className="mb-6 rounded-full border border-border bg-card/85 px-4 py-1.5 text-xs font-medium shadow-sm"
                variant="secondary"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Open source community
              </Badge>

              {/* Heading */}
              <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Meet the people
                <span className="headline-highlight mt-1 block font-extrabold">
                  behind the work.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-lg text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
                Developers, researchers, and open-source contributors working
                together across the world to build, maintain, and advance the
                ecosystem.
              </p>

              {/* Stats */}
              <div className="mt-10 grid max-w-lg grid-cols-3 overflow-hidden rounded-2xl border border-border bg-card/60 shadow-sm">
                <div className="px-4 py-5">
                  <Stat label="Contributors" value={people.length} />
                </div>

                <div className="border-l border-white/10 px-4 py-5">
                  <Stat label="OSS contributors" value={ossCount} />
                </div>

                <div className="border-l border-white/10 px-4 py-5">
                  <Stat label="ELIXIR Nodes represented" value={nodeCount} />
                </div>
              </div>

              {/* <div className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
                <div className="h-px w-8 bg-border" />
                <span>Contributors from around the world</span>
              </div> */}
            </div>

            {/* RIGHT — Globe */}
            <div className="relative flex h-[480px] items-center justify-center lg:h-[620px]">
              {/* Ambient glow */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-teal/[0.08] blur-[100px]" />

              {/* Globe */}
              <div className="relative z-10 h-full w-full">
                <Globe3D
                  config={{
                    atmosphereColor: '#2AABBF',
                    atmosphereIntensity: 20,
                    bumpScale: 5,
                    autoRotateSpeed: 0.3,
                  }}
                  markers={contributorMarkers}
                  onMarkerClick={(marker) => {
                    const contributor = people.find(
                      (person) => person.name === marker.label,
                    );

                    if (!contributor) {
                      return;
                    }

                    setQuery('');
                    clear();

                    const contributorIndex = people.findIndex(
                      (person) => person.name === contributor.name,
                    );

                    setVisibleCount(
                      Math.max(INITIAL_COUNT, contributorIndex + 1),
                    );

                    setHighlightedContributor(contributor.name);

                    const elementId = `contributor-${encodeURIComponent(
                      contributor.name,
                    )}`;

                    setTimeout(() => {
                      const element = document.getElementById(elementId);

                      if (element) {
                        element.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        });
                      }
                    }, 100);

                    setTimeout(() => {
                      setHighlightedContributor(null);
                    }, 2500);
                  }}
                />
              </div>

              <div className="pointer-events-none absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-background to-transparent" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        {/* Header & Controls */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Contributors
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Showing {Math.min(visibleCount, filtered.length)} of{' '}
              {filtered.length} {filtered.length === 1 ? 'person' : 'people'}{' '}
              matching your search.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-10 rounded-xl pl-9 pr-9"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search contributors..."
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

            {/* Filters */}
            <FilterChips
              onClear={clear}
              onToggle={toggle}
              options={filterOptions}
              selected={selected}
            />

            {/* View Toggle (Grid / List) */}
            <div className="flex rounded-xl border bg-muted/40 p-1">
              <button
                aria-label="Grid view"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                aria-label="List view"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Directory Content */}
        {filtered.length > 0 ? (
          <div className="space-y-8">
            {/* Grid or List Layout */}
            {viewMode === 'grid' ? (
              <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleContributors.map((person) => (
                  <div
                    id={`contributor-${encodeURIComponent(person.name)}`}
                    key={person.name}
                  >
                    <ContributorCard
                      highlighted={highlightedContributor === person.name}
                      person={person}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {visibleContributors.map((person) => (
                  <div
                    id={`contributor-${encodeURIComponent(person.name)}`}
                    key={person.name}
                  >
                    <ContributorListItem
                      highlighted={highlightedContributor === person.name}
                      person={person}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Load More Button */}
            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  className="group rounded-full border-border/80 px-8 font-medium hover:border-primary/50 hover:bg-muted/50"
                  onClick={() => setVisibleCount((prev) => prev + 20)}
                  size="lg"
                  variant="outline"
                >
                  Load more contributors
                  <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed bg-muted/20 px-6 text-center">
            <div className="mb-4 rounded-2xl border bg-card p-4 shadow-sm">
              <Users className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No contributors found</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Try a different name, role, or filter.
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
        )}
      </section>
    </main>
  );
}
function ContributorListItem({
  person,
  highlighted = false,
}: {
  person: Contributor;
  highlighted?: boolean;
}) {
  const roles = rolesOf(person);

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between gap-4 rounded-xl border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center',
        highlighted &&
          'border-primary ring-2 ring-primary/60 bg-primary/[0.06]',
      )}
      role="article"
    >
      {/* Left section: Avatar & Info */}
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="relative shrink-0">
          <div className="h-11 w-11 overflow-hidden rounded-lg border bg-muted shadow-sm">
            {person.image ? (
              <Image
                alt={person.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                height={44}
                src={person.image}
                width={44}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary/10 text-xs font-bold text-foreground">
                {initials(person.name)}
              </div>
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-success" />
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-card-foreground">
            {person.name}
          </h3>
          <Affiliation person={person} />
        </div>
      </div>

      {/* Middle section: Roles */}
      <div className="flex flex-wrap items-center gap-1.5 sm:justify-center">
        {roles.map((role) => (
          <Badge
            className="rounded-md border-border/60 bg-muted/30 px-2 py-0.5 text-xs font-normal text-muted-foreground"
            data-testid="role"
            key={role}
            variant="outline"
          >
            {role}
          </Badge>
        ))}
      </div>

      {/* Right section: Links & Badges */}
      <div className="flex items-center justify-between gap-3 border-t border-border/40 pt-3 sm:border-0 sm:pt-0">
        <ContactLinks person={person} />
        <Markers person={person} />
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="px-3 py-4 text-center sm:px-6" data-testid="stat">
      <div className="text-xl font-bold tracking-tight sm:text-2xl">
        {value}
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
        {label}
      </div>
    </div>
  );
}

function ContributorCard({
  person,
  highlighted = false,
}: {
  person: Contributor;
  highlighted?: boolean;
}) {
  const roles = rolesOf(person);

  return (
    <Card
      className={cn(
        'group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6',
        'border-border bg-card shadow-sm',
        'transition-all duration-500 hover:-translate-y-2 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/20',
        highlighted && [
          'border-primary ring-2 ring-primary/60 shadow-[0_0_40px_rgba(42,171,191,0.35)] bg-primary/[0.08]',
        ],
      )}
      role="article"
    >
      {/* Top accent line & ambient glow */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-all duration-700 opacity-0 group-hover:opacity-100" />

      <div className="relative z-10 space-y-5">
        {/* Header: Avatar, Name and Affiliation */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-primary/20 bg-muted shadow-lg transition-transform duration-500 group-hover:scale-105 group-hover:border-primary/50">
              {person.image ? (
                <Image
                  alt={person.name}
                  className="h-full w-full object-cover"
                  height={64}
                  src={person.image}
                  width={64}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary/15 text-base font-bold text-foreground">
                  {initials(person.name)}
                </div>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-success shadow-sm" />
          </div>

          {/* Names wrap rather than being cut off */}
          <div className="min-w-0">
            <h3 className="break-words text-lg font-bold leading-snug tracking-tight text-foreground decoration-brand-teal decoration-2 underline-offset-4 transition-colors group-hover:text-link group-hover:underline">
              {person.name}
            </h3>
            <div className="mt-0.5">
              <Affiliation person={person} />
            </div>
          </div>
        </div>

        {/* Roles; affiliations are in the subtitle */}
        {roles.length > 0 && (
          <div className="space-y-2 pt-2">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Roles
            </span>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((role) => (
                <Badge
                  className="rounded-lg border-border bg-muted px-2.5 py-1 text-xs font-normal text-muted-foreground transition-colors group-hover:border-primary/20"
                  data-testid="role"
                  key={role}
                  variant="outline"
                >
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer: Links and Badges */}
      <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <ContactLinks person={person} />
        <Markers person={person} />
      </div>
    </Card>
  );
}

// The ELIXIR Node, the ELIXIR Hub or EMBL-EBI (with its flag), or else
// "OSS contributor" or "External contributor", on one line
function Affiliation({ person }: { person: Contributor }) {
  const { label, flag } = affiliation(person);
  return (
    <p className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-muted-foreground">
      {flag && (
        <Image
          alt={`Flag of ${label}`}
          className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover ring-1 ring-border"
          height={12}
          src={`/flags/${flag}.svg`}
          width={18}
        />
      )}
      <span data-testid="affiliation">{label}</span>
    </p>
  );
}

// The GSoC and Lead badges
function Markers({ person }: { person: Contributor }) {
  const markers = [
    ...(isGSoC(person) ? [{ label: 'GSoC', Icon: Sparkles }] : []),
    ...(isLead(person) ? [{ label: 'Lead', Icon: Star }] : []),
  ];
  if (!markers.length) {
    return null;
  }
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {markers.map(({ label, Icon }) => (
        <Badge
          className="flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-gradient-to-r from-primary/20 to-brand-orange/20 px-3 py-1 text-xs font-bold text-foreground shadow-sm"
          key={label}
          variant="secondary"
        >
          <Icon aria-hidden="true" className="h-3 w-3" />
          {label}
        </Badge>
      ))}
    </div>
  );
}

const linkClass =
  'flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-muted-foreground hover:bg-primary/10 hover:text-foreground hover:border-primary/30 transition-all';

function ContactLinks({ person }: { person: Contributor }) {
  return (
    <div className="flex items-center gap-2">
      {person.github && (
        <a
          aria-label="GitHub profile"
          className={linkClass}
          href={person.github}
          rel="noreferrer"
          target="_blank"
        >
          <FaGithub className="h-4 w-4" />
        </a>
      )}
      {person.linkedin && (
        <a
          aria-label="LinkedIn profile"
          className={linkClass}
          href={person.linkedin}
          rel="noreferrer"
          target="_blank"
        >
          <FaLinkedin className="h-4 w-4" />
        </a>
      )}
      {person.website && (
        <a
          aria-label="Website"
          className={linkClass}
          href={person.website}
          rel="noreferrer"
          target="_blank"
        >
          <Globe className="h-4 w-4" />
        </a>
      )}
      {person.email && (
        <a
          aria-label="Send email"
          className={linkClass}
          href={`mailto:${emailAddress(person.email)}`}
        >
          <Mail className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}
