// The card system of the Toolkit, Testbed, Trust, Funding and Contributors
// pages: every card is a stack of sections, one per row of its grid. A card
// spans as many rows of its `CardGrid` as it has sections and passes them on
// (CSS subgrid), so the n-th section of every card in a row starts at the
// same height. Each layout has a fixed number of sections; a card leaves one
// empty rather than skipping it. See "Cards" in the README.
import { ReactNode } from 'react';
import Image from 'next/image';
import { BookOpen, Check, ExternalLink, Globe, Mail } from 'lucide-react';
import { FaGithub, FaGitlab } from 'react-icons/fa6';
import { CARD_LIMITS, type CardColumns } from '@/lib/card-text';
import { cn } from '@/lib/utils';
import {
  initials,
  isGitlabUrl,
  linkButton,
  Monogram,
  primaryButton,
} from './shared';
import type { NodeStatus, Owner } from './types';

// The sections of each layout, top to bottom:
// - resource: header, description, value propositions, tags or operator,
//   contact, buttons (Toolkit products, core services, AAAI standards)
// - organisation: logo, heading, contact, buttons (Nodes, AAAI providers)
// - funding: header, three detail rows, description, acknowledgement,
//   contact, buttons (grants)
// - person: header, tags, buttons (contributors)
export const CARD_ROWS = {
  resource: 6,
  organisation: 4,
  funding: 8,
  person: 3,
} as const;
export type CardLayout = keyof typeof CARD_ROWS;

// Literal class names, so that Tailwind finds them
export const ROW_SPAN: Record<CardLayout, string> = {
  resource: 'row-span-6',
  organisation: 'row-span-4',
  funding: 'row-span-8',
  person: 'row-span-3',
};

// Cards of people have few sections, and many have no tags or no buttons, so
// rows of cards would differ in height. Where the grid has several columns,
// these rows have room for two lines of tags (CARD_TAGS) and for the buttons
// on every card: all cards are of one height, also while more are loading.
// Buttons: 44 px, 2 x 16 px padding (`ButtonBar`), 1 px border. Tags: 20 px
// above and 24 px below (`CardTags`), two lines of up to 25 px, 6 px between.
const EQUAL_HEIGHT =
  'md:[&>[data-section=buttons]]:min-h-[77px] md:[&>[data-section=tags]]:min-h-[100px]';

/** The grid of a page section: one column on phones, then two or three */
export function CardGrid({
  columns,
  children,
}: {
  columns: CardColumns;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid gap-6 md:grid-cols-2',
        columns === 3 && 'xl:grid-cols-3',
      )}
      data-card-grid={columns}
    >
      {children}
    </div>
  );
}

interface CardProps {
  id: string;
  layout: CardLayout;
  // A dashed border, e.g. for what is still onboarding
  dashed?: boolean;
  // A ring, e.g. for the contributor picked on the globe
  highlighted?: boolean;
  children: ReactNode;
}

export function Card({
  id,
  layout,
  dashed = false,
  highlighted = false,
  children,
}: CardProps) {
  return (
    <article
      className={cn(
        // Sections sit on the rows of the grid; the card's own gap is 0, as
        // the sections bring their spacing
        'grid min-w-0 scroll-mt-28 grid-rows-subgrid gap-y-0 rounded-2xl border bg-card text-card-foreground shadow-sm transition-[border-color,box-shadow] duration-200 [overflow-wrap:anywhere] hover:shadow-lg target:ring-2 target:ring-primary/30',
        ROW_SPAN[layout],
        layout === 'person' && EQUAL_HEIGHT,
        dashed
          ? 'border-dashed hover:border-warning/50'
          : 'hover:border-primary/40',
        highlighted && 'border-primary ring-2 ring-primary/60',
      )}
      data-card-layout={layout}
      id={id}
    >
      {children}
    </article>
  );
}

// - tile: a logo on a square tile
// - large: the same, 64 instead of 44 px, for logos with lettering
// - photo: a person's photo, round
export type LogoKind = 'tile' | 'large' | 'photo';

/** A person's photo, round and decorative (the name follows), else initials */
export function PersonPhoto({
  name,
  photo,
  small = false,
}: {
  name: string;
  photo: string | null;
  // 32 instead of 44 px, for the contact section
  small?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-full border bg-muted',
        small ? 'h-8 w-8' : 'h-11 w-11',
      )}
      data-logo="photo"
    >
      {photo ? (
        <Image
          alt=""
          className="object-cover"
          fill
          sizes={small ? '32px' : '44px'}
          src={photo}
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            'flex h-full w-full items-center justify-center font-semibold text-muted-foreground',
            small ? 'text-[11px]' : 'text-sm',
          )}
        >
          {initials(name)}
        </div>
      )}
    </div>
  );
}

// Logos are made for white backgrounds, so they sit on white in both themes
function LogoTile({
  name,
  logo,
  alt,
  kind,
}: {
  name: string;
  logo: string | null;
  alt?: string;
  kind: LogoKind;
}) {
  if (kind === 'photo') {
    return <PersonPhoto name={name} photo={logo} />;
  }
  if (!logo) {
    return <Monogram name={name} />;
  }
  return (
    <div
      className={cn(
        'relative shrink-0 rounded-xl border bg-white p-1.5',
        kind === 'large' ? 'h-16 w-16' : 'h-11 w-11',
      )}
      data-logo={kind}
    >
      <div className="relative h-full w-full">
        <Image
          alt={alt ?? `${name} logo`}
          className="object-contain"
          fill
          sizes={kind === 'large' ? '64px' : '44px'}
          src={logo}
        />
      </div>
    </div>
  );
}

/** Logo, photo or initials, title (with a badge) and subtitle */
export function ResourceHeader({
  name,
  subtitle,
  logo = null,
  logoAlt,
  logoKind = 'tile',
  badge,
}: {
  name: string;
  // A tagline (one line at common laptop widths, see the data tests), the
  // period of a grant, or an affiliation with its flag
  subtitle: ReactNode;
  logo?: string | null;
  // Replaces the default alt text "<name> logo"
  logoAlt?: string;
  logoKind?: LogoKind;
  badge?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex gap-4 px-6 pt-6',
        logoKind === 'large' ? 'items-center' : 'items-start',
      )}
      data-section="header"
    >
      <LogoTile alt={logoAlt} kind={logoKind} logo={logo} name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-lg font-semibold tracking-tight">{name}</h3>
          {badge}
        </div>
        <div className="mt-0.5 text-sm font-medium text-primary">
          {subtitle}
        </div>
      </div>
    </div>
  );
}

/**
 * Labelled facts, e.g. of a grant: each is a section (row) of its own, so
 * that they line up across cards. One without a value shows a dash.
 */
export function CardDetails({
  details,
}: {
  details: readonly { label: string; value?: string }[];
}) {
  return (
    <dl className="contents">
      {details.map(({ label, value }, index) => (
        <div
          className={cn(
            'grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 px-6 text-sm leading-5',
            index === 0 ? 'pt-5' : 'pt-2',
          )}
          data-section="detail"
          key={label}
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-foreground">
            {value ?? (
              <>
                <span aria-hidden="true">–</span>
                <span className="sr-only">Not listed</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** How the funder asks to be acknowledged; an empty row where nothing is set */
export function CardAcknowledgement({ children }: { children?: ReactNode }) {
  return (
    <div data-section="acknowledgement">
      {children && (
        <div className="px-6 pt-5">
          <div className="border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Acknowledgement
            </p>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

// An empty row where a card has no description yet
export function CardDescription({ children }: { children?: string }) {
  return (
    <p
      className="px-6 pt-4 text-sm leading-6 text-muted-foreground"
      data-section="description"
    >
      {children}
    </p>
  );
}

/** The value propositions (three), check-marked */
export function ValuePoints({ points }: { points: string[] }) {
  return (
    <ul className="space-y-2 px-6 pt-5" data-section="points">
      {points.slice(0, CARD_LIMITS.points).map((point) => (
        <li className="flex items-start gap-2.5 text-sm" key={point}>
          <Check
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-success"
          />
          <span className="min-w-0 leading-5 text-foreground/80">{point}</span>
        </li>
      ))}
    </ul>
  );
}

/** Chips such as standards and licences; an empty row where a card has none */
export function CardTags({
  children,
  last = false,
}: {
  children?: ReactNode;
  // The last section before the buttons keeps its distance from their rule
  last?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap content-start gap-1.5 px-6 pt-5',
        last && 'pb-6',
      )}
      data-section="tags"
    >
      {children}
    </div>
  );
}

export function Tag({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  className?: string;
  tone?: 'neutral' | 'teal' | 'olive' | 'outline' | 'success';
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px]',
        tone === 'neutral' &&
          'border bg-secondary font-medium text-secondary-foreground',
        tone === 'teal' && 'bg-brand-teal/15 font-semibold text-foreground',
        tone === 'olive' && 'bg-brand-olive/20 font-semibold text-foreground',
        tone === 'outline' &&
          'text-muted-foreground ring-1 ring-inset ring-border',
        tone === 'success' && 'bg-success/15 font-semibold text-foreground',
        className,
      )}
      data-testid="tag"
    >
      {children}
    </span>
  );
}

/** Organisation layout: the logo on a white panel, else the name */
export function OrganisationLogo({
  name,
  logo,
}: {
  name: string;
  logo: string | null;
}) {
  return (
    <div
      className="flex h-24 items-center justify-center rounded-t-2xl border-b bg-white px-6"
      data-section="logo"
    >
      {logo ? (
        <div className="relative h-12 w-full max-w-[220px]">
          <Image
            alt={`${name} logo`}
            className="object-contain"
            fill
            sizes="220px"
            src={logo}
          />
        </div>
      ) : (
        <span className="text-center text-base font-semibold text-brand-royal">
          {name}
        </span>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: NodeStatus }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-foreground',
        status === 'live' ? 'bg-success/15' : 'bg-warning/15',
      )}
    >
      {status === 'live' ? 'Live' : 'Onboarding'}
    </span>
  );
}

interface OrganisationHeadingProps {
  name: string;
  // The flag's file name in public/flags/ and its alt text
  flag: { code: string; alt: string };
  // Next to the flag, e.g. the ELIXIR Node or a cloud region
  location: string;
  // Links the location, e.g. to the Node's card
  locationHref?: string;
  status: NodeStatus;
  // The card's title (Nodes, providers) or a line in it (core services)
  asTitle?: boolean;
  // A rule above it, where it follows other sections
  divided?: boolean;
}

/** Large name, flag with location, status badge */
export function OrganisationHeading({
  name,
  flag,
  location,
  locationHref,
  status,
  asTitle = true,
  divided = false,
}: OrganisationHeadingProps) {
  const Name = asTitle ? 'h3' : 'p';
  const place = (
    <>
      <Image
        // Decorative where the location is a link: its text follows
        alt={locationHref ? '' : flag.alt}
        className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-border"
        height={16}
        src={`/flags/${flag.code}.svg`}
        width={24}
      />
      {location}
    </>
  );
  return (
    <div
      className={cn('px-6', divided ? 'pt-5' : 'pt-6')}
      data-section="organisation"
    >
      <div className={cn(divided && 'border-t pt-4')}>
        <Name className="text-lg font-semibold leading-snug tracking-tight">
          {name}
        </Name>
        <div className="mt-2 flex items-center justify-between gap-4">
          {locationHref ? (
            <a
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
              href={locationHref}
            >
              {place}
            </a>
          ) : (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {place}
            </p>
          )}
          <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
}

export const EXTERNAL_NOTE = 'Maintained outside ELIXIR On-Cloud';

function ContactPerson({ person }: { person: Owner }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <PersonPhoto name={person.name} photo={person.image} small />
      <p className="truncate text-sm font-medium text-foreground">
        {person.name}
      </p>
    </div>
  );
}

/**
 * Contact people under a role label, e.g. "Maintainer" or "Recipients";
 * without one, the "External" placeholder: for products outside our GitHub
 * organisation and the standards of others. The button bar links their email.
 */
export function ContactSection({
  role,
  person,
}: {
  role: string;
  // One person or organisation, or several (stacked)
  person: Owner | readonly Owner[] | null;
}) {
  const people =
    person === null ? [] : Array.isArray(person) ? person : [person];
  return (
    <div className="px-6 pb-6 pt-5" data-section="contact">
      <div className="border-t pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {role}
        </p>
        {people.length > 0 ? (
          <div className="space-y-2">
            {people.map((one) => (
              <ContactPerson key={one.name} person={one} />
            ))}
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground"
            >
              <Globe className="h-4 w-4" />
            </div>
            <div className="min-w-0 text-xs leading-tight">
              <p className="text-sm font-medium text-foreground">External</p>
              <p className="text-muted-foreground">{EXTERNAL_NOTE}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Writes to the person of the contact section
function ContactButton({ name, email }: { name: string; email: string }) {
  return (
    <a
      aria-label={`Contact ${name}`}
      className={linkButton}
      href={`mailto:${email}`}
    >
      <Mail className="h-4 w-4" />
      Contact
    </a>
  );
}

/**
 * The buttons, always the last section: links on the left, then "Contact",
 * and the card's main action on the right
 */
export function ButtonBar({
  children,
  contact = null,
  primary,
}: {
  children?: ReactNode;
  // The person of the contact section: "Contact" where they have an email
  contact?: Owner | null;
  primary?: ReactNode;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-2 border-t px-6 py-4"
      data-section="buttons"
    >
      {children}
      {contact?.email && (
        <ContactButton email={contact.email} name={contact.name} />
      )}
      {primary && <div className="ml-auto flex">{primary}</div>}
    </div>
  );
}

// Opens in a new tab, as all links of the bar but "Contact"
export function OutLink({
  href,
  label,
  primary = false,
  children,
}: {
  href: string;
  // The accessible name, where the text alone is ambiguous
  label?: string;
  primary?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      aria-label={label}
      className={primary ? primaryButton : linkButton}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

export function DocsButton({
  name,
  url,
  primary = false,
}: {
  name: string;
  url: string;
  primary?: boolean;
}) {
  return (
    <OutLink href={url} label={`${name} documentation`} primary={primary}>
      <BookOpen className="h-4 w-4" />
      Docs
    </OutLink>
  );
}

export function CodeButton({ name, url }: { name: string; url: string }) {
  return (
    <OutLink href={url} label={`${name} source code`}>
      {isGitlabUrl(url) ? (
        <FaGitlab className="h-4 w-4" />
      ) : (
        <FaGithub className="h-4 w-4" />
      )}
      Code
    </OutLink>
  );
}

/** A main action that leaves the site, e.g. "Open service" */
export function ActionButton({
  href,
  label,
  icon,
  children,
  primary = true,
}: {
  href: string;
  // As for OutLink
  label?: string;
  icon?: ReactNode;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <OutLink href={href} label={label} primary={primary}>
      {icon}
      {children}
      <ExternalLink className="h-3 w-3 opacity-70" />
    </OutLink>
  );
}
