import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ExternalLink, ShieldCheck } from 'lucide-react';
import aaaiData from '@/data/aaai.json';
import standardsData from '@/data/standards.json';
import { LoadOnScroll } from '@/components/catalog/load-on-scroll';
import { StandardCatalog } from '@/components/catalog/standard-card';
import { NodeCard } from '@/components/catalog/node-card';
import { FeedbackCallout, PageHero } from '@/components/catalog/page-hero';
import type { ElixirNode, Standard } from '@/components/catalog/types';
import { CARD_COLUMNS } from '@/lib/card-text';
import { DOCS_POLICIES_URL } from '@/lib/site';

// AAAI read widely: authentication, authorisation, accounting and audit, and
// what they build on
const DESCRIPTION =
  'Open standards and trusted providers for identity, access, accounting and audit across the federation, from sign-in and permissions to security, privacy, provenance and attestations.';

export const metadata: Metadata = {
  title: 'Trust',
  description: DESCRIPTION,
};

// In the order of the data file
const standards = standardsData.standards as Standard[];
// The AAAI providers that the federation's services trust for login
const providers = aaaiData.providers as ElixirNode[];

export default function TrustPage() {
  return (
    <div className="bg-background">
      <PageHero
        actions={
          <>
            <Link
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              href="#standards"
            >
              Browse standards
              <ArrowDown className="h-4 w-4" />
            </Link>
            <a
              className="inline-flex h-11 items-center gap-2 rounded-full border bg-card px-6 text-sm font-semibold transition-colors hover:bg-muted"
              href={DOCS_POLICIES_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              Read the policies
              <ExternalLink className="h-4 w-4" />
            </a>
          </>
        }
        description={DESCRIPTION}
        eyebrow="AAAI integration"
        icon={<ShieldCheck className="h-3.5 w-3.5" />}
        stats={[
          { value: standards.length, label: 'AAAI standards' },
          { value: providers.length, label: 'AAAI providers' },
        ]}
        title={
          <>
            ELIXIR On-Cloud&apos;s{' '}
            <span className="headline-highlight">Trust</span>
          </>
        }
      />

      <section
        aria-labelledby="standards-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-14 lg:px-8"
        id="standards"
      >
        <h2
          className="mb-6 text-2xl font-semibold tracking-tight"
          id="standards-heading"
        >
          AAAI standards
        </h2>
        <StandardCatalog standards={standards} />
        {/* Required by the OpenID Foundation's trademark usage policy */}
        <p className="mt-6 text-xs text-muted-foreground">
          OpenID® and OpenID® Connect™ are trademarks (registered in various
          countries) of the OpenID Foundation.
        </p>
      </section>

      <section
        aria-labelledby="aaai-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-14 lg:px-8"
        id="aaai"
      >
        <h2
          className="mb-6 text-2xl font-semibold tracking-tight"
          id="aaai-heading"
        >
          AAAI providers
        </h2>
        <LoadOnScroll columns={CARD_COLUMNS.nodes} noun="providers">
          {providers.map((provider) => (
            <NodeCard
              key={provider.code}
              liaisonLabel="Provider liaison"
              node={provider}
            />
          ))}
        </LoadOnScroll>
      </section>

      <FeedbackCallout subject="standard or provider" />
    </div>
  );
}
