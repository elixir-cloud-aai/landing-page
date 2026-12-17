// Shared outbound links. Keep these in one place so they can't drift apart.
export const DOCS_HUB_URL = 'https://docs.elixir-on.cloud/';
// Read the Docs serves the site under `/en/latest/`; the root redirects there,
// but deeper paths need the prefix
export const DOCS_OPERATORS_URL =
  'https://docs.elixir-on.cloud/en/latest/operators/';
export const DOCS_POLICIES_URL =
  'https://docs.elixir-on.cloud/en/latest/operators/policies/';
export const WEBSITE_REPO_URL =
  'https://github.com/elixir-cloud-aai/landing-page';
/** Version of this build, from package.json (set in next.config.js) */
export const WEBSITE_VERSION = process.env.SITE_VERSION;
export const WEBSITE_RELEASE_URL = `${WEBSITE_REPO_URL}/releases/tag/v${WEBSITE_VERSION}`;
export const FEEDBACK_URL =
  'https://github.com/elixir-cloud-aai/landing-page/issues/new/choose';
export const DISCUSSIONS_URL =
  'https://github.com/elixir-cloud-aai/elixir-cloud-aai/discussions';
export const GA4GH_DRIVER_PROJECT_URL =
  'https://www.ga4gh.org/driver_project/elixir-cloud-and-aai/';
/**
 * Releases of the promotion materials (flyer, poster, slide deck and brand
 * kit): the releases page, not a fixed tag, so the link follows new releases.
 */
export const BRAND_RELEASES_URL =
  'https://github.com/elixir-cloud-aai/brand/releases';
export const CONTACT_EMAIL = 'cloud-service@elixir-europe.org';
export const SLACK_URL =
  'https://join.slack.com/t/elixir-cloud/shared_invite/zt-1uvebyx1e-NcC0Hof2guT9df~haBdQaw';

// The core services of the Testbed page, from services.json, in this order:
// the portal on the left, the registry on the right. The registry lists all
// other services.
export const CORE_SERVICE_IDS = [
  'elixir-on-cloud-portal',
  'elixir-on-cloud-registry',
] as const;
