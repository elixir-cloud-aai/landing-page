import type { Metadata } from 'next';
import { ArrowDown, ExternalLink, Network } from 'lucide-react';
import nodesData from '@/data/nodes.json';
import servicesData from '@/data/services.json';
import { HashRedirect } from '@/components/catalog/hash-redirect';
import { FeedbackCallout, PageHero } from '@/components/catalog/page-hero';
import { SameHeight } from '@/components/catalog/same-height';
import { ServiceCard } from '@/components/catalog/service-catalog';
import { NODE_CARDS, NodeCard } from '@/components/catalog/node-card';
import type { ElixirNode, Service } from '@/components/catalog/types';
import { DOCS_OPERATORS_URL } from '@/lib/site';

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

// The core services, in this order: the portal on the left, the registry on
// the right. The registry lists all other services.
const CORE_SERVICE_IDS = ['elixir-on-cloud-portal', 'elixir-on-cloud-registry'];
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
            <a
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              href="#nodes"
            >
              Browse Nodes
              <ArrowDown className="h-4 w-4" />
            </a>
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
            <span className="bg-gradient-to-r from-elixirgreen via-teal-500 to-elixirblue bg-clip-text text-transparent">
              Testbed
            </span>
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
        <div className="grid auto-rows-fr gap-6 md:grid-cols-2">
          {coreServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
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
        <div className="grid auto-rows-fr gap-6 md:grid-cols-2 xl:grid-cols-3">
          {nodes.map((node) => (
            <NodeCard key={node.code} node={node} />
          ))}
        </div>
      </section>

      <SameHeight group={NODE_CARDS} />

      <FeedbackCallout subject="Node" />
    </div>
  );
}
