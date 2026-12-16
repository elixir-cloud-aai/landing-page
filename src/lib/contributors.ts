import contributorData from '@/data/contributor.json';

// A person on the Contributors page. `roles` mixes affiliations (an ELIXIR
// Node, "OSS Contributor", "External Contributor") with roles proper, e.g.
// "GSoC '21 Contributor" or "GA4GH Driver Project Champion". `active` marks
// who contributes now (tag and filter "Active"); without it, nobody is.
export type Contributor = {
  name: string;
  active?: boolean;
  image?: string | null;
  roles?: string[];
  email?: string | null;
  github?: string | null;
  linkedin?: string | null;
  // The full URL, https://orcid.org/<iD>
  orcid?: string | null;
  website?: string | null;
};

// The ELIXIR Nodes that contributors are affiliated with, and the flag
// (`public/flags/<code>.svg`) shown with each. The ELIXIR Hub and EMBL-EBI
// are international, so they get the EU flag.
export const NODE_FLAGS: Readonly<Record<string, string>> = {
  'ELIXIR Czech Republic': 'cz',
  'ELIXIR Finland': 'fi',
  'ELIXIR Germany': 'de',
  'ELIXIR Greece': 'gr',
  'ELIXIR Hub': 'eu',
  'ELIXIR Netherlands': 'nl',
  'ELIXIR Switzerland': 'ch',
  'ELIXIR United Kingdom': 'gb',
  'EMBL-EBI': 'eu',
};

// Affiliations that are not ELIXIR Nodes: the ELIXIR Hub coordinates the
// Nodes but is not one of them.
const NOT_NODES = new Set(['ELIXIR Hub']);

const OSS = 'oss contributor';
const EXTERNAL = 'external contributor';

// The leads of ELIXIR On-Cloud, marked with a "Lead" badge
export const LEADS: readonly string[] = [
  'Alex Kanitz',
  'Jonathan Tedds',
  'Martin Kuba',
];

const lower = (role: string) => role.toLowerCase();

// Node names must match NODE_FLAGS exactly (own keys only)
const isNode = (role: string) => Object.hasOwn(NODE_FLAGS, role);

// An ELIXIR Node, "OSS Contributor" or "External Contributor"
const isAffiliation = (role: string) =>
  isNode(role) || [OSS, EXTERNAL].includes(lower(role));

/**
 * The contributor's ELIXIR affiliation, if any: an ELIXIR Node, the ELIXIR
 * Hub or EMBL-EBI (the first, if several).
 */
export function elixirNode(person: Contributor): string | null {
  return person.roles?.find(isNode) ?? null;
}

/** Whether the contributor is with an ELIXIR Node, the Hub or EMBL-EBI. */
export function isELIXIR(person: Contributor): boolean {
  return !!elixirNode(person);
}

/**
 * Whether one of the contributor's roles is an affiliation: an ELIXIR Node,
 * "OSS Contributor" or "External Contributor".
 */
export function hasAffiliation(person: Contributor): boolean {
  return (person.roles ?? []).some(isAffiliation);
}

export function isOSS(person: Contributor): boolean {
  return (person.roles ?? []).some((role) => lower(role) === OSS);
}

export function isGSoC(person: Contributor): boolean {
  return (person.roles ?? []).some((role) => lower(role).includes('gsoc'));
}

export function isLead(person: Contributor): boolean {
  return LEADS.includes(person.name);
}

/** Whether the data marks the contributor as active. */
export function isActive(person: Contributor): boolean {
  return person.active === true;
}

/** Everyone who is neither an OSS contributor nor with ELIXIR. */
export function isExternal(person: Contributor): boolean {
  return !isOSS(person) && !elixirNode(person);
}

/**
 * The subtitle under the contributor's name: their ELIXIR Node with its
 * flag, or else "OSS contributor" or "External contributor".
 */
export function affiliation(person: Contributor): {
  label: string;
  flag: string | null;
} {
  const node = elixirNode(person);
  if (node) {
    return { label: node, flag: NODE_FLAGS[node] };
  }
  return {
    label: isOSS(person) ? 'OSS contributor' : 'External contributor',
    flag: null,
  };
}

/** The roles proper: all but the affiliations. */
export function roles(person: Contributor): string[] {
  return (person.roles ?? []).filter((role) => !isAffiliation(role));
}

/** The tag of who contributes now */
export const ACTIVE = 'Active';
/** The tag of the leads of ELIXIR On-Cloud */
export const LEAD = 'Lead';

/**
 * The card's one tag list: "Active" and "Lead" where they apply, then the
 * roles. GSoC needs no tag of its own: its roles say it.
 */
export function tags(person: Contributor): string[] {
  return [
    ...(isActive(person) ? [ACTIVE] : []),
    ...(isLead(person) ? [LEAD] : []),
    ...roles(person),
  ];
}

/**
 * The ELIXIR Nodes that contributors come from, EMBL-EBI included, the Hub
 * not (it isn't a Node). Counts every Node of a contributor with several.
 */
export function nodesRepresented(people: readonly Contributor[]): string[] {
  return Array.from(
    new Set(
      people.flatMap((person) =>
        (person.roles ?? []).filter(
          (role) => isNode(role) && !NOT_NODES.has(role),
        ),
      ),
    ),
  );
}

/**
 * The address to mail, also from a Markdown link such as
 * `[a@b.org](mailto:a@b.org)`.
 */
export function emailAddress(email: string): string {
  const link = /^\[[^\]]*\]\(mailto:([^)]+)\)$/.exec(email.trim());
  return link ? link[1] : email.trim();
}

/** Orders contributors by name (ascending, alphanumerical); a new array. */
export function sortContributors<T extends Contributor>(
  people: readonly T[],
): T[] {
  return [...people].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' }),
  );
}

export const contributors: Contributor[] = sortContributors(
  contributorData as Contributor[],
);
