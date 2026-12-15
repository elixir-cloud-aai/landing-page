import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ElixirNode } from '@/components/catalog/types';
import nodesData from '@/data/nodes.json';
import servicesData from '@/data/services.json';
import { redirectFromHash } from '@/lib/hash-redirect';
import { flagCode } from '@/lib/nodes';
import TestbedPage, { metadata } from './page';

// Spy on the redirect; the real one still runs (and does nothing without
// the #aaai hash).
vi.mock('@/lib/hash-redirect', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/hash-redirect')>();
  return { redirectFromHash: vi.fn(actual.redirectFromHash) };
});

const nodes = nodesData.nodes as ElixirNode[];

const region = (name: string) => within(screen.getByRole('region', { name }));

const nodeCards = () => region('Nodes').getAllByRole('article');

const cardFor = (node: ElixirNode) =>
  nodeCards().find((card) => card.id === node.code.toLowerCase())!;

const service = (id: string) => servicesData.services.find((s) => s.id === id)!;

const coreCards = () => region('Core services').getAllByRole('article');

describe('Testbed page: core services', () => {
  it('shows the portal on the left and the registry on the right', () => {
    render(<TestbedPage />);
    expect(
      coreCards().map(
        (card) => within(card).getByRole('heading', { level: 3 }).textContent,
      ),
    ).toEqual([
      service('elixir-on-cloud-portal').name,
      service('elixir-on-cloud-registry').name,
    ]);
    coreCards().forEach((card, index) => {
      const { deploymentUrl } = service(
        ['elixir-on-cloud-portal', 'elixir-on-cloud-registry'][index],
      );
      expect(
        within(card).getByRole('link', { name: /Open service/ }),
      ).toHaveAttribute('href', deploymentUrl);
    });
    expect(region('Core services').queryByText(/Demonstrator/)).toBeNull();
  });

  it('shows no filters, search, Node coverage or standard badges', () => {
    render(<TestbedPage />);
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    coreCards().forEach((card, index) => {
      expect(card).not.toHaveTextContent(/Node coverage/i);
      // A badge is an element with just the standard's name; the texts may
      // still mention the standard
      const { standards } = service(
        ['elixir-on-cloud-portal', 'elixir-on-cloud-registry'][index],
      );
      expect(standards.length).toBeGreaterThan(0);
      standards.forEach((standard) =>
        expect(within(card).queryByText(standard)).toBeNull(),
      );
    });
  });

  it('names the service owner and the Node that runs each service', () => {
    render(<TestbedPage />);
    coreCards().forEach((card) => {
      const tile = within(card);
      // The operator as on the Node cards, separate from the owner
      expect(
        tile.getByText('Berlin Institute of Health at Charité (BIH)'),
      ).toBeInTheDocument();
      expect(tile.getByText('Live')).toBeInTheDocument();
      expect(tile.queryByText('About the software')).toBeNull();
      expect(tile.getByText('Service owner')).toBeInTheDocument();
      expect(tile.getByText('Valentin Schneider-Lunitz')).toBeInTheDocument();
      // Links to the Node's card further down the page
      expect(
        tile.getByRole('link', { name: 'ELIXIR Germany' }),
      ).toHaveAttribute('href', '#de');
    });
    // The link's target exists
    expect(nodeCards().map((card) => card.id)).toContain('de');
  });

  it('links the docs of the deployment, not of the product', () => {
    render(<TestbedPage />);
    const [portal, registry] = coreCards();
    // No deployment docs for Krini yet
    expect(
      within(portal).queryByRole('link', { name: /documentation/ }),
    ).toBeNull();
    expect(
      within(registry).getByRole('link', { name: /documentation/ }),
    ).toHaveAttribute(
      'href',
      'https://docs.elixir-on.cloud/en/latest/operators/cloud-registry/',
    );
  });
});

describe('Testbed page', () => {
  it('shows the title, description and stats of the Testbed', () => {
    const { container } = render(<TestbedPage />);
    expect(metadata.title).toBe('Testbed');
    expect(metadata.description).toMatch(/ELIXIR Nodes and partners\.$/);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "ELIXIR On-Cloud's Testbed",
    );
    // The offer has one name: no "Demo" or "Sandbox" left on the page
    expect(container).not.toHaveTextContent(/\bdemo\b|sandbox/i);
    expect(
      screen.getByText(
        'Whether you are a prospective adopter or implementer: Try our reference federation, deployed across various ELIXIR Nodes and partners.',
      ),
    ).toBeInTheDocument();
    // Each stat is a <dd> value after its <dt> label (shown in reverse)
    const stats = Array.from(container.querySelectorAll('dl > div')).map(
      (stat) => [
        stat.querySelector('dt')!.textContent,
        stat.querySelector('dd')!.textContent,
      ],
    );
    expect(stats).toEqual([
      ['Core services', '2'],
      ['Nodes', String(nodes.length)],
    ]);
    expect(nodes).toHaveLength(6);
  });

  it('has the two sections in order', () => {
    render(<TestbedPage />);
    // The labelled sections, i.e. without the feedback note at the end
    expect(
      screen
        .getAllByRole('region')
        .map((section) => section.getAttribute('aria-labelledby'))
        .map((id) => document.getElementById(id!)!.textContent),
    ).toEqual(['Core services', 'Nodes']);
  });

  // The AAAI providers moved to the Trust page
  it('no longer shows the AAAI providers', () => {
    const { container } = render(<TestbedPage />);
    expect(container.querySelector('#aaai')).toBeNull();
    expect(container).not.toHaveTextContent(/AAAI|Life Science Login logo/);
    expect(screen.queryByText('Provider liaison')).toBeNull();
  });

  // Old links and bookmarks to /testbed#aaai go to the providers on Trust
  it('sends the old #aaai anchor to the Trust page', () => {
    render(<TestbedPage />);
    expect(redirectFromHash).toHaveBeenCalledWith(
      window.location,
      '#aaai',
      '/trust#aaai',
    );
  });

  // Also when the hash changes without a page load
  it('checks the anchor again when the hash changes', () => {
    const { unmount } = render(<TestbedPage />);
    vi.mocked(redirectFromHash).mockClear();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(redirectFromHash).toHaveBeenCalledTimes(1);
    unmount();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(redirectFromHash).toHaveBeenCalledTimes(1);
  });

  it('no longer links Node services to the removed Services page', () => {
    const { container } = render(<TestbedPage />);
    expect(container.querySelector('a[href^="/services"]')).toBeNull();
  });
});

describe('Testbed page: card layouts', () => {
  // The sections of the cards line up across a row (card.tsx)
  it('builds the core services and Nodes from the shared sections', () => {
    render(<TestbedPage />);
    coreCards().forEach((card) =>
      expect(card).toHaveAttribute('data-card-layout', 'resource'),
    );
    nodeCards().forEach((card) =>
      expect(card).toHaveAttribute('data-card-layout', 'organisation'),
    );
  });

  it('labels the liaisons of the Nodes as "Node liaison"', () => {
    render(<TestbedPage />);
    nodes.forEach((node) => {
      const card = within(cardFor(node));
      if (node.liaison) {
        expect(card.getByText('Node liaison')).toBeInTheDocument();
      }
    });
  });
});

describe('Testbed page: Nodes', () => {
  it('shows one card per Node, titled with its institute', () => {
    render(<TestbedPage />);
    expect(nodeCards()).toHaveLength(nodes.length);
    nodes.forEach((node) => {
      expect(
        within(cardFor(node)).getByRole('heading', { level: 3 }),
      ).toHaveTextContent(node.institute ?? node.name);
    });
  });

  it('shows flag, status, liaison and links on every card', () => {
    render(<TestbedPage />);
    nodes.forEach((node) => {
      const card = within(cardFor(node));
      expect(card.getByAltText(`Flag of ${node.country}`)).toHaveAttribute(
        'src',
        `/flags/${flagCode(node)}.svg`,
      );
      // Next to the flag: the location, else the Node's name
      expect(card.getByText(node.location ?? node.name)).toBeInTheDocument();
      expect(
        card.getByText(node.status === 'live' ? 'Live' : 'Onboarding'),
      ).toBeInTheDocument();
      if (node.liaison) {
        expect(card.getByText(node.liaison.name)).toBeInTheDocument();
      }
      if (node.website) {
        const host = new URL(node.website).hostname.replace(/^www\./, '');
        expect(card.getByRole('link', { name: host })).toHaveAttribute(
          'href',
          node.website,
        );
      }
      // The liaison's email only, no general address instead
      expect(
        card
          .queryAllByRole('link', { name: /^Contact/ })
          .map((link) => link.getAttribute('href')),
        node.code,
      ).toEqual(node.liaison?.email ? [`mailto:${node.liaison.email}`] : []);
    });
  });

  // Not an ELIXIR Node: no "ELIXIR" on its card
  it('shows the JAN DIGITRUST Node with its location', () => {
    render(<TestbedPage />);
    const article = region('Nodes')
      .getAllByRole('article')
      .find((a) => a.id === 'jan-digitrust')!;
    const card = within(article);
    expect(card.getByRole('heading', { level: 3 })).toHaveTextContent(
      'JAN DIGITRUST',
    );
    expect(card.getByAltText('JAN DIGITRUST logo')).toHaveAttribute(
      'src',
      '/nodes/jan-digitrust.png',
    );
    expect(card.getByAltText('Flag of France')).toHaveAttribute(
      'src',
      '/flags/fr.svg',
    );
    expect(card.getByText('Nebius eu-west-1')).toBeInTheDocument();
    expect(card.getByText('Live')).toBeInTheDocument();
    expect(card.getByText('Node liaison')).toBeInTheDocument();
    expect(card.getByText('Pavel Nikonorov')).toBeInTheDocument();
    // The liaison's image is decorative: the name follows
    expect(
      article.querySelector('img[src="/contributors/pavel_nikonorov.jpg"]'),
    ).not.toBeNull();
    expect(
      card.getByRole('link', { name: 'jandigitrust.org' }),
    ).toHaveAttribute('href', 'https://www.jandigitrust.org/');
    expect(
      card.getByRole('link', { name: 'Contact Pavel Nikonorov' }),
    ).toHaveAttribute('href', 'mailto:pavel@jandigitrust.org');
    expect(article).not.toHaveTextContent(/ELIXIR/i);
  });

  // /nodes redirects here, and the browser keeps the #fragment: old links
  // such as /nodes#cz still land on their card
  it('keeps the anchors of the old Nodes page', () => {
    const { container } = render(<TestbedPage />);
    nodes.forEach((node) => {
      const card = container.querySelector(`#${node.code.toLowerCase()}`);
      expect(card, node.code).not.toBeNull();
      expect(region('Nodes').getAllByRole('article')).toContain(card);
    });
  });

  it('sorts the Nodes by name', () => {
    render(<TestbedPage />);
    const names = nodeCards().map(
      (card) => nodes.find((node) => card.id === node.code.toLowerCase())!.name,
    );
    expect(names).toEqual(
      nodes
        .map((node) => node.name)
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
    );
    // nodes.json is not in this order, so the page does the sorting
    expect(nodes.map((node) => node.name)).not.toEqual(names);
  });

  // The registry lists the services of each Node
  it('lists no services on the Node cards', () => {
    render(<TestbedPage />);
    nodeCards().forEach((card) => {
      expect(card).not.toHaveTextContent(/ELIXIR On-Cloud services/i);
      expect(card).not.toHaveTextContent(/None yet/);
      servicesData.services.forEach((s) =>
        expect(within(card).queryByText(s.name, { exact: false })).toBeNull(),
      );
    });
  });

  it('never says "Planned"', () => {
    const { container } = render(<TestbedPage />);
    expect(container).not.toHaveTextContent(/planned/i);
  });
});
