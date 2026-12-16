'use client';

// A person of the Contributors page on the card system: photo, name and
// affiliation, one tag list ("Active", "Lead", roles) and the buttons
import { type ReactNode, useId, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Mail } from 'lucide-react';
import { visibleTagCount } from '@/lib/card-text';
import {
  ACTIVE,
  affiliation,
  type Contributor,
  emailAddress,
  tags,
} from '@/lib/contributors';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import { ButtonBar, Card, CardTags, ResourceHeader, Tag } from './card';
import { logoButton } from './shared';

/** The ELIXIR Node (with its flag), else e.g. "OSS contributor" */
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

/**
 * "Active" and "Lead" where they apply, then the roles. Where they don't fit
 * the lines of a card, "More..." shows the rest: a button, set apart from the
 * tags. Cards in three columns (`xl`) are wider and may show more at first.
 */
export function ContributorTags({ person }: { person: Contributor }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const all = tags(person);
  const narrow = visibleTagCount(all, 'narrow');
  const wide = visibleTagCount(all, 'wide');
  return (
    <>
      <span className="contents" id={listId}>
        {(expanded ? all : all.slice(0, wide)).map((tag, index) => (
          <Tag
            className={cn(
              !expanded && index >= narrow && 'hidden xl:inline-flex',
            )}
            key={tag}
            tone={tag === ACTIVE ? 'success' : 'neutral'}
          >
            {tag}
          </Tag>
        ))}
      </span>
      {narrow < all.length && (
        <button
          aria-controls={listId}
          aria-expanded={expanded}
          className={cn(
            'ml-1.5 inline-flex h-6 items-center gap-0.5 text-xs font-medium text-primary underline underline-offset-2 hover:no-underline',
            wide === all.length && 'xl:hidden',
          )}
          onClick={() => setExpanded(!expanded)}
          type="button"
        >
          {expanded ? 'Less' : 'More...'}{' '}
          <span className="sr-only">roles of {person.name}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn('h-3 w-3', expanded && 'rotate-180')}
          />
        </button>
      )}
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
        className={logoButton}
        href={href}
        {...(opensTab && { rel: 'noopener noreferrer', target: '_blank' })}
      >
        {children}
      </a>
    </Tooltip>
  );
}

// The brands' own files, unmodified: black in light mode, white in dark mode,
// as none of the icons may be recoloured to the site's colours. ORCID's are
// those for iDs that weren't authenticated with ORCID's sign-in, as ours come
// from a file. See "Contributors" in the README.
const LOGOMARKS = {
  linkedin: {
    black: '/linkedin/InBug-Black.png',
    white: '/linkedin/InBug-White.png',
    width: 840,
    height: 779,
  },
  github: {
    black: '/github/GitHub_Invertocat_Black.svg',
    white: '/github/GitHub_Invertocat_White.svg',
    width: 98,
    height: 96,
  },
  orcid: {
    black: '/orcid/ORCID-iD_icon_unauth_BW_vector.svg',
    white: '/orcid/ORCID-iD_icon_unauth_reversed_vector.svg',
    width: 32,
    height: 32,
  },
} as const;

// 24 px high, the size ORCID recommends; decorative, as the link has a name
function Logomark({ brand }: { brand: keyof typeof LOGOMARKS }) {
  const { black, white, width, height } = LOGOMARKS[brand];
  return (
    <>
      <Image
        alt=""
        className="h-6 w-auto dark:hidden"
        height={height}
        src={black}
        unoptimized
        width={width}
      />
      <Image
        alt=""
        className="hidden h-6 w-auto dark:block"
        height={height}
        src={white}
        unoptimized
        width={width}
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
          {/* Black and white, as the logomarks next to it */}
          <Mail className="h-6 w-6 text-black dark:text-white" />
        </LogoButton>
      )}
      {linkedin && (
        <LogoButton
          href={linkedin}
          label={`${name} on LinkedIn`}
          text="LinkedIn"
        >
          <Logomark brand="linkedin" />
        </LogoButton>
      )}
      {github && (
        <LogoButton href={github} label={`${name} on GitHub`} text="GitHub">
          <Logomark brand="github" />
        </LogoButton>
      )}
      {orcid && (
        <LogoButton
          href={orcid}
          label={`ORCID iD of ${name} (unauthenticated)`}
          text="ORCID iD (unauthenticated)"
        >
          <Logomark brand="orcid" />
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
