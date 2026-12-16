import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ExternalLink, Network } from 'lucide-react';
import nodesData from '@/data/nodes.json';
import servicesData from '@/data/services.json';
import { HashRedirect } from '@/components/catalog/hash-redirect';
import { FeedbackCallout, PageHero } from '@/components/catalog/page-hero';
import { LoadOnScroll } from '@/components/catalog/load-on-scroll';
import { ServiceCard } from '@/components/catalog/service-catalog';
import { NodeCard } from '@/components/catalog/node-card';
import type { ElixirNode, Service } from '@/components/catalog/types';
import { CARD_COLUMNS } from '@/lib/card-text';
import { operatorOf } from '@/lib/nodes';
import { CORE_SERVICE_IDS, DOCS_OPERATORS_URL } from '@/lib/site';

const DESCRIPTION =
  'Whether you are a prospective adopter or implementer: Try our reference federation, deployed across various ELIXIR Nodes and partners.';

export const metadata: Metadata = {
  title: 'Testbed',
  description: DESCRIPTION,
};

// By name, ascending, alphanumerical
const nodes = [...(nodesData.nodes as ElixirNode[])].sort((a, b) =>
  a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' }),
);
const services = servicesData.services as Service[];

const coreServices = CORE_SERVICE_IDS.map((id) =>
  services.find((service) => service.id === id)!,
);

export default function TestbedPage() {
  return (
    <div className="bg-background">
      {/* The AAAI providers moved to the Trust page */}
      <HashRedirect hash="#aaai" to="/trust#aaai" />
      <PageHero
        actions={
          <>
            <Link
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              href="#nodes"
            >
              Browse Nodes
              <ArrowDown className="h-4 w-4" />
            </Link>
            <a
              className="inline-flex h-11 items-center gap-2 rounded-full border bg-card px-6 text-sm font-semibold transition-colors hover:bg-muted"
              href={DOCS_OPERATORS_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              Onboard your Node
              <ExternalLink className="h-4 w-4" />
            </a>
          </>
        }
        description={DESCRIPTION}
        eyebrow="Live federation"
        icon={<Network className="h-3.5 w-3.5" />}
        stats={[
          { value: coreServices.length, label: 'Core services' },
          { value: nodes.length, label: 'Nodes' },
        ]}
        title={
          <>
            ELIXIR On-Cloud&apos;s{' '}
            <span className="headline-highlight">Testbed</span>
          </>
        }
      />

      <section
        aria-labelledby="services-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-14 lg:px-8"
        id="services"
      >
        <h2
          className="mb-6 text-2xl font-semibold tracking-tight"
          id="services-heading"
        >
          Core services
        </h2>
        {/* Two columns at every width from md up, so the registry is always
            on the right */}
        <LoadOnScroll columns={CARD_COLUMNS.coreServices} noun="core services">
          {coreServices.map((service) => (
            <ServiceCard
              key={service.id}
              operator={operatorOf(service, nodes)}
              service={service}
            />
          ))}
        </LoadOnScroll>
      </section>

      <section
        aria-labelledby="nodes-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-14 lg:px-8"
        id="nodes"
      >
        <h2
          className="mb-6 text-2xl font-semibold tracking-tight"
          id="nodes-heading"
        >
          Nodes
        </h2>
        <LoadOnScroll columns={CARD_COLUMNS.nodes} noun="Nodes">
          {nodes.map((node) => (
            <NodeCard key={node.code} node={node} />
          ))}
        </LoadOnScroll>
      </section>

      <FeedbackCallout subject="Node" />
    </div>
  );
}
