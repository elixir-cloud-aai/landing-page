import { Clock, Globe } from 'lucide-react';
import { flagCode } from '@/lib/nodes';
import {
  ActionButton,
  ButtonBar,
  Card,
  CardDescription,
  CardTags,
  CodeButton,
  ContactSection,
  DocsButton,
  OrganisationHeading,
  ResourceHeader,
  ValuePoints,
} from './card';
import type { ElixirNode, NodeStatus, Service } from './types';

const STATUS: Record<NonNullable<Service['status']>, NodeStatus> = {
  Live: 'live',
  Onboarding: 'onboarding',
};

/**
 * A core service of the Testbed: the Resource layout, with the organisation
 * that operates it (its Node, as on the Node cards) in place of tags.
 */
export function ServiceCard({
  service,
  operator,
}: {
  service: Service;
  // The Node that runs the service
  operator: ElixirNode | null;
}) {
  // Only from the service: the liaison of its Node may be someone else
  const owner = service.owners[0] ?? null;

  return (
    <Card
      dashed={service.status === 'Onboarding'}
      id={service.id}
      layout="resource"
    >
      <ResourceHeader
        logo={service.logo}
        name={service.name}
        subtitle={service.tagline}
      />
      <CardDescription>{service.blurb}</CardDescription>
      <ValuePoints points={service.features} />
      {operator ? (
        <OrganisationHeading
          asTitle={false}
          divided
          flag={{
            code: flagCode(operator),
            alt: `Flag of ${operator.country}`,
          }}
          location={operator.location ?? operator.name}
          // The Node's card further down the page
          locationHref={`#${operator.code.toLowerCase()}`}
          name={operator.institute ?? operator.name}
          status={service.status ? STATUS[service.status] : operator.status}
        />
      ) : (
        <CardTags />
      )}
      <ContactSection person={owner} role="Service owner" />
      <ButtonBar
        contact={owner}
        primary={
          service.deploymentUrl ? (
            <ActionButton
              href={service.deploymentUrl}
              icon={<Globe className="h-4 w-4" />}
            >
              Open service
            </ActionButton>
          ) : service.trackingUrl ? (
            <ActionButton
              href={service.trackingUrl}
              icon={<Clock className="h-4 w-4" />}
              primary={false}
            >
              Track deployment
            </ActionButton>
          ) : (
            <span className="text-xs text-muted-foreground">
              Public endpoint coming soon
            </span>
          )
        }
      >
        {service.docsUrl && (
          <DocsButton name={service.name} url={service.docsUrl} />
        )}
        {service.repoUrl && (
          <CodeButton name={service.name} url={service.repoUrl} />
        )}
      </ButtonBar>
    </Card>
  );
}
