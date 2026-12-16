import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  ElixirNode,
  Owner,
  Product,
  Service,
} from '@/components/catalog/types';
import contributors from './contributor.json';
import { EU_EMBLEM, type Grant, grantLogo, PROGRAMMES } from '@/lib/funding';
import funding from './funding.json';
import nodesData from './nodes.json';
import productsData from './product.json';
import { flagCode } from '@/lib/nodes';
import { hasAffiliation, LEADS, NODE_FLAGS } from '@/lib/contributors';
import { GA4GH_DRIVER_PROJECT_URL } from '@/lib/site';
import projects from './project.json';
import servicesData from './services.json';

// Most changes to the site are edits to these files. These tests catch broken
// references and missing assets before they reach the live site.

const products = productsData.products as Product[];
const services = servicesData.services as Service[];
const nodes = nodesData.nodes as ElixirNode[];

const publicFile = (path: string) =>
  existsSync(join(process.cwd(), 'public', path));

const duplicates = (values: string[]) =>
  values.filter((value, index) => values.indexOf(value) !== index);

const expectHttpsOrNull = (url: string | null | undefined) => {
  if (url == null) {
    return;
  }
  // Throws for malformed values, e.g. "https://" without a host.
  const parsed = new URL(url);
  expect(parsed.protocol, url).toBe('https:');
  expect(parsed.hostname, url).toMatch(/^[^.]+(\.[^.]+)+$/);
};

const sha256 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex');

// An ORCID iD as a URL, with its check digit (ISO 7064 MOD 11-2)
const isOrcidUrl = (url: string) => {
  const iD = /^https:\/\/orcid\.org\/((?:\d{4}-){3}\d{3}[\dX])$/.exec(url)?.[1];
  if (!iD) {
    return false;
  }
  const digits = iD.replaceAll('-', '');
  const sum = [...digits.slice(0, -1)].reduce(
    (total, digit) => (total + Number(digit)) * 2,
    0,
  );
  const check = (12 - (sum % 11)) % 11;
  return digits.at(-1) === (check === 10 ? 'X' : String(check));
};

const expectImageExists = (owner: Owner | null) => {
  if (owner?.image) {
    expect(publicFile(owner.image), owner.image).toBe(true);
  }
};

describe('product.json', () => {
  it('has unique ids', () => {
    expect(duplicates(products.map((p) => p.id))).toEqual([]);
  });

  it.each(products.map((p) => [p.id, p] as const))(
    '%s has the required fields and valid links',
    (_, product) => {
      expect(product.name).toBeTruthy();
      expect(product.tagline).toBeTruthy();
      expect(product.blurb).toBeTruthy();
      expectHttpsOrNull(product.repoUrl);
      expectHttpsOrNull(product.docsUrl);
      expectImageExists(product.owner);
      expect(typeof product.partner).toBe('boolean');
      expect(typeof product.cloudNative).toBe('boolean');
      // Where the repository lives decides, not who maintains it: products
      // in our GitHub organisation name their maintainer, all others are
      // partner products, whose cards say "External"
      const ours = !!product.repoUrl?.startsWith(
        'https://github.com/elixir-cloud-aai/',
      );
      expect(!!product.owner?.name).toBe(ours);
      expect(product.partner).toBe(!ours);
    },
  );
});

describe('services.json', () => {
  const productIds = new Set(products.map((p) => p.id));
  const nodeCodes = new Set(nodes.map((n) => n.code));

  it('has unique ids', () => {
    expect(duplicates(services.map((s) => s.id))).toEqual([]);
  });

  it.each(services.map((s) => [s.id, s] as const))(
    '%s is consistent',
    (_, service) => {
      expect(service.name).toBeTruthy();
      expect([null, 'Live', 'Onboarding']).toContain(service.status);
      expectHttpsOrNull(service.deploymentUrl);
      expectHttpsOrNull(service.docsUrl);
      expectHttpsOrNull(service.repoUrl);
      expectHttpsOrNull(service.trackingUrl);
      // A public endpoint means the service is live.
      if (service.deploymentUrl) {
        expect(service.status).toBe('Live');
      }
      if (service.relatedProductId) {
        expect(productIds).toContain(service.relatedProductId);
      }
      service.nodes.forEach((node) => {
        expect(nodeCodes, `unknown Node ${node.code}`).toContain(node.code);
        // Service cards show the Node's name and flag
        const listed = nodes.find((n) => n.code === node.code)!;
        expect(node.name).toBe(listed.name);
        expect(flagCode(node), node.code).toBe(flagCode(listed));
        expect(['live', 'onboarding']).toContain(node.status);
      });
      service.owners.forEach(expectImageExists);
    },
  );
});

// The federation spans ELIXIR Nodes and partners such as JAN DIGITRUST
it('describes the TES Network as across ELIXIR Nodes and partners', () => {
  const network = services.find((s) => s.id === 'tes-network')!;
  expect(network.tagline).toContain('ELIXIR Nodes and partners');
  expect(network.blurb).toContain('ELIXIR Nodes and partners');
});

// Removed products, which no text should still point to
const REMOVED_PRODUCTS = ['TES Dashboard', 'GA4GH I/O Schema'];

it.each(REMOVED_PRODUCTS)(
  'no product or service text mentions the %s',
  (name) => {
    const texts = JSON.stringify([productsData, servicesData]);
    expect(texts).not.toContain(name);
  },
);

describe('nodes.json', () => {
  it('has unique codes', () => {
    expect(duplicates(nodes.map((n) => n.code))).toEqual([]);
  });

  it.each(nodes.map((n) => [n.code, n] as const))(
    '%s has its assets and valid links',
    (_, node) => {
      expect(node.name).toBeTruthy();
      expect(['live', 'onboarding']).toContain(node.status);
      expect(publicFile(`flags/${flagCode(node)}.svg`)).toBe(true);
      if (node.logo) {
        expect(publicFile(node.logo), node.logo).toBe(true);
      }
      expectHttpsOrNull(node.website);
      expect(node.liaison?.name).toBeTruthy();
      expectImageExists(node.liaison);
    },
  );

  // A code that isn't a country code needs the flag's country code
  it.each(nodes.map((n) => [n.code, n] as const))(
    '%s has a two-letter flag code',
    (_, node) => {
      expect(flagCode(node)).toMatch(/^[a-z]{2}$/);
    },
  );

  // Not an ELIXIR Node: its own name, and the location next to the flag
  it('lists the JAN DIGITRUST Node', () => {
    const node = nodes.find((n) => n.name === 'JAN DIGITRUST');
    expect(node).toEqual({
      code: 'JAN-DIGITRUST',
      flag: 'FR',
      name: 'JAN DIGITRUST',
      location: 'Nebius eu-west-1',
      country: 'France',
      status: 'live',
      institute: null,
      website: 'https://www.jandigitrust.org/',
      logo: '/nodes/jan-digitrust.png',
      liaison: {
        name: 'Pavel Nikonorov',
        email: 'pavel@jandigitrust.org',
        image: '/contributors/pavel_nikonorov.jpg',
      },
    });
    expect(JSON.stringify(node)).not.toMatch(/ELIXIR/i);
  });
});

describe('funding.json', () => {
  // Dates from CORDIS, https://cordis.europa.eu/project/id/101131096
  it('lists ELIXIR-STEERS as CORDIS has it', () => {
    const steers = funding.find((grant) => grant.title === 'ELIXIR-STEERS');
    expect(steers).toMatchObject({
      funder: 'Horizon Europe Research Infrastructures',
      grantNumber: '101131096',
      category: 'Horizon Europe',
      recipients: ['ELIXIR Compute Platform'],
      startDate: '2024-02-01',
      endDate: '2027-01-31',
      formattedDuration: '1 February 2024 - 31 January 2027',
    });
  });

  // Title and dates of the two studies as in their project plans
  it('lists the container grants once each', () => {
    const containers = funding.filter(
      (grant) => grant.funder === 'ELIXIR Strategic Implementation Study',
    );
    expect(
      containers.map(({ title, project, startDate, endDate }) => [
        title,
        project,
        startDate,
        endDate,
      ]),
    ).toEqual([
      [
        'Container Services',
        'Making container services integratable, sustainable and widely used',
        '2021-06-01',
        '2023-05-31',
      ],
      [
        'Reproducible Containers',
        'Deploying Reproducible Containers and Workflows Across Cloud Environments',
        '2019-06-01',
        '2021-05-31',
      ],
    ]);
  });

  it('lists the two earlier grants of the Compute Platform', () => {
    expect(
      funding
        .filter((grant) => grant.funder === 'ELIXIR Platform Task')
        .map(({ title, startDate, endDate }) => [title, startDate, endDate]),
    ).toEqual([
      ['Compute Platform 2022-23', '2022-01-01', '2023-12-31'],
      ['Compute Platform 2019-21', '2019-06-01', '2021-05-31'],
    ]);
  });

  // The code of ELIXIR's website, also in the acknowledgement
  it('names the Compute Platform grant by one code', () => {
    const grant = funding.find(
      (g) => g.project === 'ELIXIR Compute Platform (2024-26)',
    )!;
    const code = '2024-TECHNOLOGY-Compute';
    expect([grant.title, grant.grantNumber]).toEqual([code, code]);
    expect(grant.acknowledgement!.text).toContain(code);
  });

  it.each(funding.map((grant) => [grant.project, grant] as const))(
    '%s has a logo for its card',
    (_, grant) => {
      const { src } = grantLogo(grant as Grant);
      expect(src).toBeTruthy();
      expect(publicFile(src!), src!).toBe(true);
    },
  );

  // The EU emblem must stay the European Commission's official file,
  // unmodified: its SHA-256 (the "Funded by the European Union" PNG,
  // English, positive, of the Commission's download centre)
  it('serves the official EU emblem, unmodified', () => {
    expect(sha256(join(process.cwd(), 'public', EU_EMBLEM.src))).toBe(
      'd075e964f944e97fbc543ef883415da8397a1fe148c324724612109dc7735375',
    );
  });

  it.each(PROGRAMMES.map(({ name }) => [name]))('has grants of %s', (name) => {
    expect(funding.some((grant) => grant.category === name)).toBe(true);
  });

  it('has unique ids', () => {
    expect(duplicates(funding.map((grant) => grant.id))).toEqual([]);
  });

  it.each(funding.map((grant) => [grant.project, grant] as const))(
    '%s names its programme and dates',
    (_, grant) => {
      // The programme is the filter and, by default, title and logo
      expect(PROGRAMMES.map(({ name }) => name)).toContain(grant.category);
      expect(grant.funder.startsWith(grant.category)).toBe(true);
      // ISO dates, as the listing sorts them as text
      expect(grant.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(grant.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(grant.startDate <= grant.endDate).toBe(true);
      expect(grant.project).toBeTruthy();
      expect(grant.recipients.length).toBeGreaterThan(0);
      expect(grant.formattedDuration).toBeTruthy();
    },
  );
});

describe('contributor.json', () => {
  // The cards link these by icon
  it('links GitHub, LinkedIn and websites over https', () => {
    contributors.forEach((c) => {
      expectHttpsOrNull(c.github);
      expectHttpsOrNull(c.linkedin);
      expectHttpsOrNull(c.website);
    });
  });

  // The full URL, as ORCID asks for it, with a valid check digit (the last
  // character, ISO 7064 MOD 11-2), so that a typo doesn't link a stranger
  it('gives ORCID iDs as https://orcid.org/<iD>', () => {
    const invalid = contributors
      .map((c) => c.orcid)
      .filter((orcid) => orcid != null && !isOrcidUrl(orcid));
    expect(invalid).toEqual([]);
  });

  it.each([
    ['https://orcid.org/0000-0002-1825-0097', true],
    // Check digit X, which stands for 10
    ['https://orcid.org/0000-0002-1694-233X', true],
    ['https://orcid.org/0000-0002-1825-0098', false],
    ['0000-0002-1825-0097', false],
    ['http://orcid.org/0000-0002-1825-0097', false],
    ['https://orcid.org/0000000218250097', false],
    ['https://orcid.org/0000-0002-1825-0097/', false],
    ['', false],
  ])('checks the ORCID iD "%s": %s', (url, valid) => {
    expect(isOrcidUrl(url)).toBe(valid);
  });

  // SHA-256 of the files in the brands' own downloads (see the README)
  it.each([
    [
      'github',
      {
        'GitHub_Invertocat_Black.svg':
          '693d7abe6f899646cc2e96856723b45e95f71885a54910b2749f6decdf7e1ee1',
        'GitHub_Invertocat_White.svg':
          'ccd84c89b1056345608fc3489357f8acc7397e49a3cdc2d418b6c8016911d47b',
      },
    ],
    [
      'linkedin',
      {
        'InBug-Black.png':
          'b80ab65537aad1b5013da98fe82d1c36c1bb4ca896fe7829a880cc5f307693ca',
        'InBug-White.png':
          'ed22a5ab46c171e3449708ff34923de7298da00ac204c7f85444db05bf888791',
      },
    ],
    [
      'orcid',
      {
        'ORCID-iD_icon_unauth_BW_vector.svg':
          'dfd6c0853aeaa93ab1a74ba9cfe5a6a06ebad9db1b8907c19c2c6ba5a4ea24c2',
        'ORCID-iD_icon_unauth_reversed_vector.svg':
          'a57548603389ee889ebd39682564173f7c16c6f47db4dfaca1cf1dabaa152b30',
      },
    ],
  ])('serves the logomarks of %s, unmodified', (brand, files) => {
    const folder = join(process.cwd(), 'public', brand);
    expect(readdirSync(folder).sort()).toEqual(Object.keys(files));
    Object.entries(files).forEach(([name, hash]) => {
      expect(sha256(join(folder, name)), name).toBe(hash);
    });
  });

  it('only references images that exist', () => {
    const missing = contributors
      .map((c) => c.image)
      .filter((image): image is string => !!image && !publicFile(image));
    expect(missing).toEqual([]);
  });

  // Left over when copying from a page that cuts long lists ("More...")
  it('has no cut-off or untrimmed roles', () => {
    const slips = contributors
      .flatMap((c) => c.roles ?? [])
      .filter((role) => role !== role.trim() || /\.\.\.|…/.test(role));
    expect(slips).toEqual([]);
  });

  // A Node spelt with other capitals would show as a role, not a subtitle
  it('spells ELIXIR Nodes exactly', () => {
    const nodes = new Map(
      Object.keys(NODE_FLAGS).map((node) => [node.toLowerCase(), node]),
    );
    const misspelt = contributors
      .flatMap((c) => c.roles ?? [])
      .filter((role) => {
        const node = nodes.get(role.trim().toLowerCase());
        return node !== undefined && node !== role;
      });
    expect(misspelt).toEqual([]);
  });

  // A Node affiliation without a flag would show as a role, not a subtitle
  it('names only ELIXIR Nodes that have a flag', () => {
    const nodeLike = /^ELIXIR [A-Z][a-z]+( [A-Z][a-z]+)*$|^EMBL-EBI$/;
    const unknown = contributors
      .flatMap((c) => c.roles ?? [])
      .filter(
        (role) => nodeLike.test(role) && !Object.hasOwn(NODE_FLAGS, role),
      );
    expect(unknown).toEqual([]);
    Object.values(NODE_FLAGS).forEach((code) => {
      expect(publicFile(`flags/${code}.svg`), code).toBe(true);
    });
  });

  // Without one, a typo in a Node name would make the person "External"
  it('gives everyone an affiliation', () => {
    const without = contributors
      .filter((c) => !hasAffiliation(c))
      .map((c) => c.name);
    expect(without).toEqual([]);
  });

  // Personal file links don't belong in a public repository: photos go into
  // public/contributors. Names only, so that the test log doesn't show a link.
  it('has no links to private file storage', () => {
    // Hosts in URLs only: an email address at icloud.com is fine
    const storage =
      /\/\/([\w-]+\.)*((drive|docs|photos|drive\.usercontent)\.google|googleusercontent|dropbox|dropboxusercontent|onedrive\.live|sharepoint|icloud)\.com\b|\/\/(photos\.app\.goo\.gl|1drv\.ms)\b/i;
    const linking = contributors
      .filter((c) => storage.test(JSON.stringify(c)))
      .map((c) => c.name);
    expect(linking).toEqual([]);
  });

  it("shows Pavel Nikonorov's image and JAN DIGITRUST links", () => {
    const pavel = contributors.find((c) => c.name === 'Pavel Nikonorov')!;
    expect(pavel.image).toBe('/contributors/pavel_nikonorov.jpg');
    expect(pavel.email).toBe(
      '[pavel@jandigitrust.org](mailto:pavel@jandigitrust.org)',
    );
    expect(pavel.website).toBe('https://www.jandigitrust.org/');
    expect(pavel.linkedin).toBe('https://www.linkedin.com/in/pavelnikonorov');
  });

  it('lists every lead', () => {
    const names = contributors.map((c) => c.name);
    LEADS.forEach((lead) => expect(names).toContain(lead));
  });
});

// GSoC grants and GSoC badges describe the same projects, so they must agree
describe('GSoC data', () => {
  const GSOC = 'Google Summer of Code';
  const gsocGrants = funding.filter((grant) => grant.category === GSOC);
  // Badges name the year with two digits, e.g. "GSoC '24 Contributor"
  const key = (name: string, yy: string) => `${name} '${yy}`;

  it('lists every GSoC project we mentored', () => {
    expect(gsocGrants).toHaveLength(18);
  });

  it('gives each GSoC badge a grant and each grant a badge', () => {
    const fromGrants = gsocGrants.flatMap((grant) =>
      grant.recipients.map((name) => key(name, grant.startDate.slice(2, 4))),
    );
    const fromBadges = contributors.flatMap((c) =>
      (c.roles ?? [])
        .map((role) => /^GSoC '(\d{2}) Contributor$/.exec(role))
        .filter((match): match is RegExpExecArray => match !== null)
        .map((match) => key(c.name, match[1])),
    );
    expect([...new Set(fromBadges)].sort()).toEqual(
      [...new Set(fromGrants)].sort(),
    );
  });

  it('assigns the 2021 GSoC projects to the right people', () => {
    const recipients = (project: string) =>
      gsocGrants.find((grant) => grant.project === project)?.recipients;
    expect(recipients('Implement reusable GA4GH UI clients')).toEqual([
      'Anurag Gupta',
    ]);
    expect(recipients('Implement TES in Galaxy/Pulsar')).toEqual([
      'Vipul Chhabra',
    ]);
  });
});

describe('project.json', () => {
  // The home page links the same GA4GH Driver Project page
  it('links the GA4GH Driver Project the home page links', () => {
    const project = projects.find((p) => p.slug === 'elixir-cloud-aai')!;
    expect([project.url, project.links.live, project.links.website]).toEqual(
      Array(3).fill(GA4GH_DRIVER_PROJECT_URL),
    );
  });
});

describe('Data files', () => {
  // Every site-relative image path in src/data/*.json, e.g. a project cover
  it('point only at images that exist in public/', () => {
    const dir = join(process.cwd(), 'src/data');
    const paths = readdirSync(dir)
      .filter((name) => name.endsWith('.json'))
      .flatMap((name) =>
        [
          ...readFileSync(join(dir, name), 'utf8').matchAll(
            /"(\/[^"]+\.(?:png|jpe?g|svg|webp|gif|ico))"/gi,
          ),
        ].map(([, path]) => `${name}: ${path}`),
      );
    expect(paths.length).toBeGreaterThan(0);
    paths.forEach((entry) => {
      const path = entry.slice(entry.indexOf(': ') + 2);
      expect(publicFile(path), entry).toBe(true);
    });
  });
});
