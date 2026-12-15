// A person of the Contributors page on the card system: photo, name and
// affiliation, one tag list (roles, "Lead", "Active") and the buttons
import Image from 'next/image';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import {
  ACTIVE,
  affiliation,
  type Contributor,
  emailAddress,
  tags,
} from '@/lib/contributors';
import {
  ButtonBar,
  Card,
  CardTags,
  EmailButton,
  OutLink,
  ResourceHeader,
  Tag,
} from './card';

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

/** Email, LinkedIn and GitHub, where known */
export function ContributorButtons({ person }: { person: Contributor }) {
  return (
    <>
      {person.email && (
        <EmailButton email={emailAddress(person.email)} name={person.name} />
      )}
      {person.linkedin && (
        <OutLink href={person.linkedin} label={`${person.name} on LinkedIn`}>
          <FaLinkedin className="h-4 w-4" />
          LinkedIn
        </OutLink>
      )}
      {person.github && (
        <OutLink href={person.github} label={`${person.name} on GitHub`}>
          <FaGithub className="h-4 w-4" />
          GitHub
        </OutLink>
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
