import { ExternalLink } from 'lucide-react';
import { flagCode } from '@/lib/nodes';
import { CONTACT_EMAIL } from '@/lib/site';
import {
  ButtonBar,
  Card,
  ContactButton,
  ContactSection,
  OrganisationHeading,
  OrganisationLogo,
} from './card';
import { linkButton } from './shared';
import type { ElixirNode } from './types';

// Short link text, e.g. "csc.fi". Falls back to the raw value, so a malformed
// URL in nodes.json can't break the page.
const hostLabel = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

/**
 * The card of an ELIXIR Node (Testbed), also used for AAAI providers (Trust;
 * same fields: the provider's name as `institute`, its infrastructure as
 * `name`): the Organisation layout.
 */
export function NodeCard({
  node,
  liaisonLabel = 'Node liaison',
}: {
  node: ElixirNode;
  liaisonLabel?: string;
}) {
  const name = node.institute ?? node.name;
  const contactUrl = node.contact?.url ?? null;

  return (
    <Card
      dashed={node.status === 'onboarding'}
      id={node.code.toLowerCase()}
      layout="organisation"
    >
      <OrganisationLogo logo={node.logo} name={name} />
      {/* The registry lists the services of each Node: no copy here, which
          would drift */}
      <OrganisationHeading
        flag={{ code: flagCode(node), alt: `Flag of ${node.country}` }}
        location={node.location ?? node.name}
        name={name}
        status={node.status}
      />
      <ContactSection person={node.liaison} role={liaisonLabel} />
      <ButtonBar
        primary={
          // Until a Node contact is listed, route questions to the central
          // team
          <ContactButton email={node.contact?.email ?? CONTACT_EMAIL} />
        }
      >
        {node.website && (
          <a
            className={linkButton}
            href={node.website}
            rel="noopener noreferrer"
            target="_blank"
          >
            {hostLabel(node.website)}
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        )}
        {contactUrl && (
          <a
            className={linkButton}
            href={contactUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Contact page
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        )}
      </ButtonBar>
    </Card>
  );
}
