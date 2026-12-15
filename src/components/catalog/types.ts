export interface Owner {
  name: string;
  email: string | null;
  image: string | null;
}

// The texts of the cards follow the limits of src/lib/card-text.ts (data
// tests): `tagline` one line, `blurb` (the description) at most four lines,
// exactly three `features` (value propositions) of at most two lines each.

export interface Product {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  features: string[];
  status?: string;
  standards: string[];
  // Made by others and listed for how well it fits; the other products are
  // ELIXIR On-Cloud's own (elixir-cloud-aai on GitHub)
  partner: boolean;
  // Runs natively on Kubernetes
  cloudNative: boolean;
  tags: string[];
  license: string | null;
  logo: string | null;
  repoUrl: string | null;
  docsUrl: string | null;
  // The maintainer, for products in our GitHub organisation; none for the
  // others, whose cards say "External"
  owner: Owner | null;
}

export type NodeStatus = 'live' | 'onboarding';

// A Node that runs a service: `code`, `flag` and `name` as in nodes.json
export interface ServiceNode {
  code: string;
  flag?: string;
  name: string;
  status: NodeStatus;
}

export type ServiceStatus = 'Live' | 'Onboarding';

export interface Service {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  features: string[];
  standards: string[];
  relatedProductId: string | null;
  // The Nodes that run it; a core service has exactly one, its operator
  nodes: ServiceNode[];
  status: ServiceStatus | null;
  tags: string[];
  logo: string | null;
  deploymentUrl: string | null;
  docsUrl: string | null;
  repoUrl: string | null;
  trackingUrl: string | null;
  // A core service has exactly one, its service owner: not necessarily the
  // liaison of its Node
  owners: Owner[];
}

// A Node of the Testbed. Most are ELIXIR Nodes, whose `code` is their
// country code; others have a code of their own and name the country of their
// flag in `flag`.
export interface ElixirNode {
  code: string;
  // Country code of the flag, where `code` isn't one
  flag?: string;
  name: string;
  // Shown next to the flag instead of `name`, e.g. a cloud region
  location?: string;
  country: string;
  status: NodeStatus;
  institute: string | null;
  website: string | null;
  logo: string | null;
  // Their email, where set, is the "Contact" button
  liaison: Owner | null;
}

// An authentication or authorisation standard of the Trust page
export interface Standard {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  features: string[];
  // Shown as chips and offered as filters: what it does first
  // (Authentication, Authorisation, Tokens), then who publishes it
  tags: string[];
  // The specification, for the "Open standard" button
  specUrl: string;
  // A code repository and official docs, where they exist
  repoUrl: string | null;
  docsUrl: string | null;
  // An official logo whose terms allow its use here; the initials otherwise
  logo: string | null;
  // Its editor, for standards of ELIXIR On-Cloud; none ("External")
  // for the standards of others
  contact: Owner | null;
}
