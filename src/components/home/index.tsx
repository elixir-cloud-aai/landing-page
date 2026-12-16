'use client';
import { FC } from 'react';
import Link from 'next/link';
import ZoomIn from '../ui/zoom-in';
import { AnimatedGridPattern } from '../ui/animated-grid-pattern';
import { cn } from '@/lib/utils';
import { MorphingText } from '../ui/morphing-text';
import Globe3D from '../ui/globe-lazy';
import { contributorMarkers } from '@/lib/contributor-markers';
import { DOCS_HUB_URL, GA4GH_DRIVER_PROJECT_URL } from '@/lib/site';
import {
  AgentIcon,
  OpenIcon,
  StandardsIcon,
  VendorIcon,
} from './commitment-icons';

// The four commitments of the brand kit, in its order (2 x 2: Open-source and
// Standards-based first), with their qualifiers and icons
const COMMITMENTS = [
  {
    title: 'Open-source',
    qualifier: 'permissive · no copyleft',
    Icon: OpenIcon,
  },
  {
    title: 'Standards-based',
    qualifier: 'GA4GH · OIDC/OAuth',
    Icon: StandardsIcon,
  },
  {
    title: 'Vendor-agnostic',
    qualifier: 'any cloud · any implementation',
    Icon: VendorIcon,
  },
  {
    title: 'Agent-ready',
    qualifier: 'open specs · discoverable services',
    Icon: AgentIcon,
  },
];

// "Federating" stays; the words after it morph. "Federating", not
// "Federated": the federation is work in progress.
const texts = [
  <span className="text-brand-royal dark:text-brand-orange" key="trust">
    Trust
  </span>,
  <span className="text-brand-royal dark:text-brand-teal" key="discovery">
    Discovery
  </span>,
  <span className="text-brand-royal dark:text-brand-olive" key="orchestration">
    Orchestration
  </span>,
  <span className="text-brand-royal dark:text-white" key="governance">
    Governance
  </span>,
];

// Defined once so the globe doesn't get a new config object on every render.
const globeConfig = {
  atmosphereColor: '#2AABBF',
  atmosphereIntensity: 20,
  bumpScale: 5,
  autoRotateSpeed: 0.3,
};

const secondaryCta =
  'inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:border-brand-teal hover:bg-muted dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10';

const primaryCta =
  'inline-flex items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90';

// "Federating" and the morphing words share one size
const federatingSize =
  'text-[clamp(2.7rem,8vw,6.5rem)] font-semibold tracking-[-0.08em] lg:text-[7rem]';

const Home: FC = () => {
  const renderTextLoop = () => (
    <MorphingText
      className={cn(federatingSize, 'text-left md:h-28')}
      texts={texts}
    />
  );

  return (
    <div className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_top,rgba(42,171,191,0.09),transparent_35%),linear-gradient(180deg,#FFFFFF_0%,#FAF9F6_100%)] dark:bg-[radial-gradient(circle_at_top,rgba(42,171,191,0.16),transparent_36%),linear-gradient(180deg,#012538_0%,#023452_100%)] dark:text-white">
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
      <div className="absolute inset-0 bg-linear-to-b/srgb from-white/55 via-transparent to-white/90 dark:from-brand-royal-deep/65 dark:via-none dark:to-brand-royal-deep/95" />

      <main className="relative mx-auto flex min-h-screen flex-col px-4 py-6 sm:px-6 md:px-10 md:py-10 lg:px-16">
        <section className="flex flex-1">
          <div className="grid w-full min-w-0 grid-cols-1 gap-12 p-5 sm:p-8 md:p-12 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:p-16 bg-card/85 border border-border rounded-[11px] dark:border-white/10 dark:bg-brand-royal-deep/70 dark:shadow-[0_30px_80px_-40px_rgba(0,0,0,0.75)]">
            <ZoomIn>
              <div className="flex flex-col justify-center">
                <div className="inline-flex w-fit items-center rounded-full border border-brand-teal/30 bg-brand-teal/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.3em] text-foreground shadow-xs dark:border-brand-teal/40 dark:bg-brand-teal/10">
                  ELIXIR On-Cloud
                </div>

                <div className="mt-8 space-y-6">
                  <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
                    A service of the ELIXIR Compute Platform · GA4GH Driver
                    Project
                  </p>
                  {/* The mission, then "Federating" with the morphing words
                      in display size */}
                  <h1 className="max-w-4xl break-words text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.04em] text-heading sm:text-5xl sm:leading-none md:text-6xl">
                    Blueprints for standards-based compute federation in the
                    life sciences
                    <span
                      className={cn(federatingSize, 'mt-8 block leading-[1]')}
                    >
                      Federating
                    </span>
                    <span className="block">{renderTextLoop()}</span>
                  </h1>
                  <p className="max-w-2xl text-pretty text-base leading-8 text-muted-foreground md:text-lg md:leading-7">
                    Analyses travel to the data, wherever it lives – and its
                    owners stay in control.
                  </p>
                </div>

                {/* The three pillars, in the order of the header; the Testbed
                    stays the main invitation */}
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link className={secondaryCta} href="/toolkit">
                    Browse the Toolkit
                  </Link>
                  <Link className={secondaryCta} href="/trust">
                    Explore Trust
                  </Link>
                  <Link className={primaryCta} href="/testbed">
                    Try the Testbed
                  </Link>
                </div>
              </div>
            </ZoomIn>

            <ZoomIn>
              <div className="flex items-center justify-center">
                <div className="relative my-16 h-[700px] w-full max-w-lg overflow-hidden rounded-xl bg-white p-10 shadow-xs ring-1 shadow-black/10 ring-brand-royal/10 sm:my-24 sm:h-[300px] md:my-32 md:h-[400px] dark:bg-card">
                  <h2 className="mb-4 text-2xl font-semibold text-heading">
                    All over the world
                  </h2>
                  {/* Above the globe, whose canvas overlaps the text from sm
                      up and would otherwise take the clicks */}
                  <p className="relative z-10 max-w-lg text-balance text-muted-foreground">
                    Meet the{' '}
                    <Link
                      className="font-medium text-primary hover:underline"
                      href="/contributors"
                    >
                      contributors
                    </Link>{' '}
                    building ELIXIR On-Cloud across Europe and beyond.
                  </p>
                  <Globe3D
                    className="absolute -bottom-96 -left-0 h-[700px]"
                    config={globeConfig}
                    markers={contributorMarkers}
                  />
                </div>
              </div>
            </ZoomIn>
          </div>
        </section>

        <ZoomIn>
          <section className="pb-8 pt-12 md:pt-16">
            <div className="grid gap-8 rounded-2xl bg-card/85 border border-border p-6 dark:border-white/10 dark:bg-brand-royal-deep/70 dark:shadow-[0_30px_80px_-40px_rgba(0,0,0,0.75)] md:p-10 lg:grid-cols-[1.1fr_0.9fr] dark:border-white/10 dark:bg-brand-royal-deep/60">
              <div className="*:not-first:mt-5">
                {/* No title: it would repeat the page */}
                <h2 className="text-sm font-medium uppercase tracking-[0.32em] text-link">
                  Project focus
                </h2>
                <p className="max-w-3xl text-base leading-8 text-muted-foreground">
                  A{' '}
                  <a
                    className="font-medium text-link underline decoration-brand-teal underline-offset-2 hover:decoration-2"
                    href={GA4GH_DRIVER_PROJECT_URL}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    GA4GH Driver Project
                  </a>{' '}
                  since its inception in 2020, ELIXIR On-Cloud (formerly known
                  as &ldquo;ELIXIR Cloud &amp; AAI&rdquo;) has brought together
                  ELIXIR Compute Platform members, open-source community
                  contributors and like-minded partner organizations to build
                  cloud-native solutions for federating research infrastructures
                  based on GA4GH and other established and evolving community
                  standards. It consults interested parties on their adoption
                  and pursues a domain- and industry-transcending vision of a
                  seamless Federation of Federations for research
                  infrastructures worldwide.
                </p>
                <a
                  className="inline-flex w-fit items-center rounded-full text-sm font-medium text-link transition hover:underline"
                  href={DOCS_HUB_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Learn more in the ELIXIR On-Cloud docs
                </a>
              </div>

              <ul
                aria-label="Commitments"
                className="grid gap-3 self-center sm:grid-cols-2"
              >
                {COMMITMENTS.map(({ title, qualifier, Icon }) => (
                  <li
                    className="flex gap-3 rounded-2xl border border-border bg-muted px-5 py-4 dark:border-white/10 dark:bg-white/5"
                    key={title}
                  >
                    <Icon className="mt-0.5 h-6 w-6 shrink-0 text-heading dark:text-brand-teal" />
                    <div>
                      <p className="font-semibold text-heading">{title}</p>
                      <p className="text-sm text-muted-foreground">
                        {qualifier}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </ZoomIn>
      </main>
    </div>
  );
};

export default Home;
