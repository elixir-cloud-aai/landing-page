import fundingData from '@/data/funding.json';
import type { Owner } from '@/components/catalog/types';

export const ELIXIR = 'ELIXIR';
export const GSOC = 'Google Summer of Code';
export const HORIZON_EUROPE = 'Horizon Europe';

/** A funding programme: the `category` of a grant. */
export type Programme = typeof ELIXIR | typeof GSOC | typeof HORIZON_EUROPE;

// An official page of a grant, e.g. its CORDIS entry; https only
export type GrantLink = { label: string; url: string };

// A grant of the Funding page. `category` is the funding programme ("ELIXIR",
// "Google Summer of Code" or "Horizon Europe"): the card's logo, a tag and
// the filter. `project` is the official title; `title` an optional short
// one, which then heads the card with `project` under it. `funder` is the
// detailed grant type, e.g. "ELIXIR Strategic Implementation Study".
// `recipients` are people (e.g. a GSoC contributor) or organisations.
// `description` (at most four lines) and `links` are optional.
export type Grant = {
  id: string;
  funder: string;
  project: string;
  title?: string;
  description?: string;
  links?: GrantLink[];
  recipients: string[];
  startDate: string;
  endDate: string;
  formattedDuration: string;
  category: Programme;
};

// The funding programmes (`category`), in the order of the filters, with
// their logos in `public/`. A new programme needs an entry here. `alt`
// replaces the default alt text "<name> logo"; `wide` gives a logo with
// lettering a wide tile instead of the square one.
export const PROGRAMMES: readonly {
  name: Programme;
  logo: string;
  alt?: string;
  wide?: boolean;
}[] = [
  { name: ELIXIR, logo: '/elixir.png' },
  { name: GSOC, logo: '/gsoc.svg' },
  // The EU emblem with "Funded by the European Union", as the EU's visual
  // identity rules ask of funded projects: the official file of the
  // European Commission, unmodified
  {
    name: HORIZON_EUROPE,
    logo: '/eu-funded-en.png',
    alt: 'Funded by the European Union',
    wide: true,
  },
];

const compareText = (a: string, b: string) =>
  a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });

/**
 * Orders grants by end date (newest first), then by start date (oldest
 * first), then by project name (ascending, alphanumerical). Returns a new
 * array.
 */
export function sortGrants<
  T extends Pick<Grant, 'startDate' | 'endDate' | 'project'>,
>(grants: readonly T[]): T[] {
  // Dates are ISO 8601 (`YYYY-MM-DD`), so they compare as strings
  return [...grants].sort(
    (a, b) =>
      b.endDate.localeCompare(a.endDate) ||
      a.startDate.localeCompare(b.startDate) ||
      compareText(a.project, b.project),
  );
}

/** The detailed grant type to show under the title, if it adds anything. */
export function grantType(grant: {
  funder: string;
  category: string;
}): string | null {
  return grant.funder !== grant.category ? grant.funder : null;
}

/** The card's title: the short title, else the official one. */
export function grantTitle(grant: { project: string; title?: string }): string {
  return grant.title ?? grant.project;
}

/**
 * The card's subtitle: the official title under a short one, else the grant
 * type, else the programme.
 */
export function grantSubtitle(grant: {
  project: string;
  title?: string;
  funder: string;
  category: string;
}): string {
  if (grant.title) {
    return grant.project;
  }
  return grantType(grant) ?? grant.category;
}

/** The card's tags: the programme and the start year. */
export function grantTags(grant: {
  category: string;
  startDate: string;
}): string[] {
  return [grant.category, grant.startDate.slice(0, 4)];
}

/**
 * The recipients for the card's contact section. People listed on the
 * Contributors page (matched by name) get their photo there; nobody's
 * address is linked.
 */
export function recipients(
  grant: { recipients: readonly string[] },
  people: readonly {
    name: string;
    image?: string | null;
    email?: string | null;
  }[],
): Owner[] {
  const photos = new Map(people.map(({ name, image }) => [name, image]));
  return grant.recipients.map((name) => ({
    name,
    image: photos.get(name) ?? null,
    email: null,
  }));
}

/** The label of the contact section. */
export function recipientLabel(count: number): string {
  return count === 1 ? 'Recipient' : 'Recipients';
}

/**
 * Returns the grants after checking that each names a known programme, so
 * that none is listed without its logo and filter, and that its links use
 * https. Pages are prerendered, so a bad entry fails the build.
 */
export function checkGrants(
  data: readonly (Omit<Grant, 'category'> & { category: string })[],
): Grant[] {
  const known = new Set<string>(PROGRAMMES.map(({ name }) => name));
  data.forEach(({ project, category, links }) => {
    if (!known.has(category)) {
      throw new Error(
        `The grant "${project}" has the unknown programme "${category}"`,
      );
    }
    links?.forEach(({ label, url }) => {
      if (!url.startsWith('https://')) {
        throw new Error(
          `The grant "${project}" has a link that is not https: "${label}"`,
        );
      }
    });
  });
  return data as Grant[];
}

export const grants: Grant[] = sortGrants(checkGrants(fundingData));
