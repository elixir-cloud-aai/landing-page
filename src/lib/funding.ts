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
// "Google Summer of Code" or "Horizon Europe"): the filter, and the card's
// logo unless the grant has its own (`logo`). `title` is a short title of one
// line; without it, the programme's name heads the card. The details show the
// official title (`project`), the grant type (`funder`, e.g. "ELIXIR Strategic
// Implementation Study") and `grantNumber`. `recipients` are people (e.g. a
// GSoC contributor) or organisations. `acknowledgement` is what the funder
// asks for, in its words: never invent one.
export type Grant = {
  id: string;
  title?: string;
  logo?: { src: string; alt: string };
  project: string;
  funder: string;
  grantNumber?: string;
  // At most four lines
  description?: string;
  acknowledgement?: { euEmblem?: boolean; text: string };
  links?: GrantLink[];
  recipients: string[];
  startDate: string;
  endDate: string;
  formattedDuration: string;
  category: Programme;
};

// The funding programmes (`category`), in the order of the filters, with
// their logos: official files, unmodified, which the cards fit into a square
// tile. A new programme needs an entry here. Horizon Europe has no logo: the
// EU allows only its emblem, which belongs in the acknowledgement
// (EU_EMBLEM), so its grants bring their project's logo.
export const PROGRAMMES: readonly { name: Programme; logo: string | null }[] = [
  { name: ELIXIR, logo: '/funding/elixir.svg' },
  { name: GSOC, logo: '/funding/gsoc.png' },
  { name: HORIZON_EUROPE, logo: null },
];

// The EU emblem with its funding statement: the European Commission's official
// file, unmodified. The flag takes 86% of the file's height. It must be at
// least 1 cm (37.8 px) high and at least as large as any other logo next to it
// (on the same card: in a 64 px tile, where a 4:3 logo is 38 px high), keep
// half its height free of text, and fit a card on a 320 px phone. See
// https://commission.europa.eu/document/download/3192a0ef-6bda-4e1a-81ca-65ade2ffad73_en?filename=eu-emblem-rules_en.pdf
export const EU_EMBLEM = {
  src: '/funding/eu-funded-en.png',
  alt: 'Funded by the European Union',
  width: 210,
  height: 47,
} as const;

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

/** The card's title: the short title, else the programme's name. */
export function grantTitle(grant: {
  title?: string;
  category: string;
}): string {
  return grant.title ?? grant.category;
}

/** The card's logo: the grant's own, else the programme's. */
export function grantLogo(grant: Pick<Grant, 'logo' | 'category'>): {
  src: string | null;
  alt: string;
} {
  return (
    grant.logo ?? {
      src: PROGRAMMES.find(({ name }) => name === grant.category)?.logo ?? null,
      alt: `${grant.category} logo`,
    }
  );
}

/** The labelled details: the same on every card, so that they line up. */
export function grantDetails(
  grant: Pick<Grant, 'project' | 'funder' | 'grantNumber'>,
): { label: string; value?: string }[] {
  return [
    { label: 'Project', value: grant.project },
    { label: 'Grant type', value: grant.funder },
    { label: 'Grant number', value: grant.grantNumber },
  ];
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

// A full https URL with a host. A pattern, as this also runs in browsers,
// where older ones lack `URL.canParse`.
const isHttpsUrl = (url: string) => /^https:\/\/[^\s/?#]+/.test(url);

/**
 * Returns the grants after checking that each names a known programme, so
 * that none is listed without its logo and filter, that Horizon Europe
 * grants have the EU emblem and a text to acknowledge it, and that links are
 * full https URLs. Pages are prerendered, so a bad entry fails the build.
 */
export function checkGrants(
  data: readonly (Omit<Grant, 'category'> & { category: string })[],
): Grant[] {
  const known = new Set<string>(PROGRAMMES.map(({ name }) => name));
  data.forEach(({ project, category, acknowledgement, links }) => {
    if (!known.has(category)) {
      throw new Error(
        `The grant "${project}" has the unknown programme "${category}"`,
      );
    }
    if (
      category === HORIZON_EUROPE &&
      !(acknowledgement?.euEmblem && acknowledgement.text.trim())
    ) {
      throw new Error(
        `The Horizon Europe grant "${project}" needs the EU emblem and a text`,
      );
    }
    links?.forEach(({ label, url }) => {
      if (!isHttpsUrl(url)) {
        throw new Error(
          `The grant "${project}" has a link that is not https: "${label}"`,
        );
      }
    });
  });
  return data as Grant[];
}

export const grants: Grant[] = sortGrants(checkGrants(fundingData));
