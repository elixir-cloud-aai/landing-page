// A person of the Contributors page on the card system: photo, name and
// affiliation, one tag list (roles, "Lead", "Active") and the buttons
import type { ReactNode } from 'react';
import Image from 'next/image';
import { Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import {
  ACTIVE,
  affiliation,
  type Contributor,
  emailAddress,
  tags,
} from '@/lib/contributors';
import { Tooltip } from '@/components/ui/tooltip';
import { ButtonBar, Card, CardTags, ResourceHeader, Tag } from './card';

/** The ELIXIR Node (with its flag), else "OSS" or "External contributor" */
export function Affiliation({ person }: { person: Contributor }) {
  const { label, flag } = affiliation(person);
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium">
      {flag && (
        <Image
          alt={`Flag of ${label}`}
          className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover ring-1 ring-border"
          height={12}
          src={`/flags/${flag}.svg`}
          width={18}
        />
      )}
      <span className="truncate" data-testid="affiliation">
        {label}
      </span>
    </span>
  );
}

/** "Active" and "Lead" where they apply, then the roles */
export function ContributorTags({ person }: { person: Contributor }) {
  return (
    <>
      {tags(person).map((tag) => (
        <Tag key={tag} tone={tag === ACTIVE ? 'success' : 'neutral'}>
          {tag}
        </Tag>
      ))}
    </>
  );
}

// A button of 44 px with a logomark: four with text need 395 px, and the
// cards have 339 px on laptops and 222 px on small phones. The text shows on
// hover and focus.
function LogoButton({
  href,
  label,
  text,
  children,
}: {
  href: string;
  // The accessible name, e.g. "Jane Doe on GitHub"
  label: string;
  text: string;
  children: ReactNode;
}) {
  const opensTab = !href.startsWith('mailto:');
  return (
    <Tooltip text={text}>
      <a
        aria-label={label}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border bg-background transition-colors hover:bg-muted"
        href={href}
        {...(opensTab && { rel: 'noopener noreferrer', target: '_blank' })}
      >
        {children}
      </a>
    </Tooltip>
  );
}

// ORCID's icon for iDs that weren't authenticated with ORCID's sign-in, as
// ours come from a file. Black on light and white on dark backgrounds, the
// variants for contrast: the green has less than 3:1 on paper. 24 px is the
// size ORCID recommends. See "Contributors" in the README.
function OrcidIcon() {
  return (
    <>
      <Image
        alt=""
        className="dark:hidden"
        height={24}
        src="/orcid/ORCID-iD_icon_unauth_BW_vector.svg"
        width={24}
      />
      <Image
        alt=""
        className="hidden dark:block"
        height={24}
        src="/orcid/ORCID-iD_icon_unauth_reversed_vector.svg"
        width={24}
      />
    </>
  );
}

/** Email, LinkedIn, GitHub and ORCID, where known, as logomarks */
export function ContributorButtons({ person }: { person: Contributor }) {
  const { name, email, linkedin, github, orcid } = person;
  return (
    <>
      {email && (
        <LogoButton
          href={`mailto:${emailAddress(email)}`}
          label={`Email ${name}`}
          text="Email"
        >
          <Mail className="h-6 w-6" />
        </LogoButton>
      )}
      {linkedin && (
        <LogoButton
          href={linkedin}
          label={`${name} on LinkedIn`}
          text="LinkedIn"
        >
          <FaLinkedin className="h-6 w-6" />
        </LogoButton>
      )}
      {github && (
        <LogoButton href={github} label={`${name} on GitHub`} text="GitHub">
          <FaGithub className="h-6 w-6" />
        </LogoButton>
      )}
      {orcid && (
        <LogoButton
          href={orcid}
          label={`ORCID iD of ${name} (unauthenticated)`}
          text="ORCID iD (unauthenticated)"
        >
          <OrcidIcon />
        </LogoButton>
      )}
    </>
  );
}

/** The id of a contributor's card: the globe scrolls to it */
export function contributorId(name: string): string {
  return `contributor-${encodeURIComponent(name)}`;
}

/** A person of the Contributors page */
export function ContributorCard({
  person,
  highlighted = false,
}: {
  person: Contributor;
  highlighted?: boolean;
}) {
  return (
    <Card
      highlighted={highlighted}
      id={contributorId(person.name)}
      layout="person"
    >
      <ResourceHeader
        logo={person.image ?? null}
        logoKind="photo"
        name={person.name}
        subtitle={<Affiliation person={person} />}
      />
      <CardTags last>
        <ContributorTags person={person} />
      </CardTags>
      <ButtonBar>
        <ContributorButtons person={person} />
      </ButtonBar>
    </Card>
  );
}
