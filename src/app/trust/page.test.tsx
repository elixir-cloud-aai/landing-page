import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Standard } from '@/components/catalog/types';
import standardsData from '@/data/standards.json';
import TrustPage, { metadata } from './page';

const standards = standardsData.standards as Standard[];

const region = (name: string) => within(screen.getByRole('region', { name }));

const standardCards = () => region('AAAI standards').getAllByRole('article');

const cardFor = (standard: Standard) =>
  standardCards().find((card) => card.id === standard.id)!;

describe('Trust page', () => {
  it('shows the title, description and stats of Trust', () => {
    const { container } = render(<TrustPage />);
    expect(metadata.title).toBe('Trust');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "ELIXIR On-Cloud's Trust",
    );
    expect(screen.getByText(metadata.description as string)).toBeVisible();
    const stats = Array.from(container.querySelectorAll('dl > div')).map(
      (stat) => [
        stat.querySelector('dt')!.textContent,
        stat.querySelector('dd')!.textContent,
      ],
    );
    expect(stats).toEqual([
      ['AAAI standards', String(standards.length)],
      ['AAAI providers', '1'],
    ]);
    // Two stats share one row at every width
    expect(container.querySelector('dl')).toHaveClass('grid-cols-2');
    expect(container.querySelector('dl')).not.toHaveClass('sm:grid-cols-4');
  });

  it('names AAAI integration and reads AAAI widely', () => {
    render(<TrustPage />);
    expect(screen.getByText('AAAI integration')).toBeVisible();
    expect(screen.queryByText('Authentication and authorisation')).toBeNull();
    // Trust covers more than authentication and authorisation
    expect(metadata.description).toBe(
      'Open standards and trusted providers for identity, access, accounting and audit across the federation, from sign-in and permissions to security, privacy, provenance and attestations.',
    );
  });

  it('has the standards first, then the providers', () => {
    render(<TrustPage />);
    expect(
      screen
        .getAllByRole('region')
        .map((section) => section.getAttribute('aria-labelledby'))
        .map((id) => document.getElementById(id!)!.textContent),
    ).toEqual(['AAAI standards', 'AAAI providers']);
  });

  it('keeps the anchor of the providers section', () => {
    const { container } = render(<TrustPage />);
    expect(container.querySelector('#aaai')).toBe(
      screen.getByRole('region', { name: 'AAAI providers' }),
    );
  });
});

describe('Trust page: AAAI standards', () => {
  it('shows one card per standard, in the order of the data file', () => {
    render(<TrustPage />);
    expect(
      standardCards().map(
        (card) => within(card).getByRole('heading', { level: 3 }).textContent,
      ),
    ).toEqual(standards.map((standard) => standard.name));
  });

  it('includes the standards of the issue and those in use today', () => {
    expect(standards.map((standard) => standard.id)).toEqual(
      expect.arrayContaining([
        'oidc',
        'oauth2',
        'jwt-access-tokens',
        'aarc-g002',
        'authzen',
        'tes-authzen',
      ]),
    );
  });

  it('links each specification as "Open standard"', () => {
    render(<TrustPage />);
    standards.forEach((standard) => {
      expect(
        within(cardFor(standard)).getByRole('link', { name: /Open standard/ }),
      ).toHaveAttribute('href', standard.specUrl);
    });
  });

  it('shows Code and Docs only where they exist', () => {
    render(<TrustPage />);
    standards.forEach((standard) => {
      const card = within(cardFor(standard));
      const code = card.queryByRole('link', { name: /source code/ });
      const docs = card.queryByRole('link', { name: /documentation/ });
      if (standard.repoUrl) {
        expect(code).toHaveAttribute('href', standard.repoUrl);
      } else {
        expect(code).toBeNull();
      }
      if (standard.docsUrl) {
        expect(docs).toHaveAttribute('href', standard.docsUrl);
      } else {
        expect(docs).toBeNull();
      }
    });
    // Both cases occur
    expect(standards.some((standard) => standard.repoUrl)).toBe(true);
    expect(standards.some((standard) => !standard.repoUrl)).toBe(true);
    expect(standards.some((standard) => !standard.docsUrl)).toBe(true);
  });

  it('links tes-authzen to the tes-authz repository and its docs', () => {
    render(<TrustPage />);
    const card = within(
      cardFor(standards.find((s) => s.id === 'tes-authzen')!),
    );
    expect(card.getByRole('link', { name: /source code/ })).toHaveAttribute(
      'href',
      'https://github.com/elixir-cloud-aai/tes-authz',
    );
    expect(card.getByRole('link', { name: /documentation/ })).toHaveAttribute(
      'href',
      'https://tes-authz.readthedocs.io/en/latest/',
    );
  });

  it('shows tagline, description and points, but no owner or software link', () => {
    render(<TrustPage />);
    standards.forEach((standard) => {
      const card = within(cardFor(standard));
      expect(card.getByText(standard.tagline)).toBeInTheDocument();
      expect(card.getByText(standard.blurb)).toBeInTheDocument();
      standard.features.forEach((feature) =>
        expect(card.getByText(feature)).toBeInTheDocument(),
      );
      expect(card.queryByText('Service owner')).toBeNull();
      expect(card.queryByText('About the software')).toBeNull();
      expect(card.queryByText(/Open service/)).toBeNull();
      standard.tags.forEach((tag) =>
        expect(card.getByText(tag)).toBeInTheDocument(),
      );
      // The maintainer of our own standard, "External" for the others
      expect(card.getByText('Maintainer')).toBeInTheDocument();
      expect(
        card.getByText(standard.contact ? standard.contact.name : 'External'),
      ).toBeInTheDocument();
    });
  });

  it('offers a search and the tags as filters', () => {
    render(<TrustPage />);
    expect(region('AAAI standards').getByRole('searchbox')).toBeVisible();
    const filters = within(
      region('AAAI standards').getByRole('group', { name: 'Filter' }),
    )
      .getAllByRole('button')
      .map((button) => button.textContent);
    expect(filters.slice(0, 3)).toEqual([
      'Authentication1',
      'Authorisation4',
      'Tokens1',
    ]);
  });

  it('shows the initials where a standard has no logo', () => {
    render(<TrustPage />);
    standards
      .filter((standard) => !standard.logo)
      .forEach((standard) => {
        expect(within(cardFor(standard)).queryByRole('img')).toBeNull();
      });
  });

  it('names the owner of the OpenID marks', () => {
    render(<TrustPage />);
    // The first reference carries the trademark symbols (OIDF policy 2.3)
    expect(
      within(cardFor(standards.find((s) => s.id === 'oidc')!)).getByRole(
        'heading',
        { level: 3 },
      ),
    ).toHaveTextContent('OpenID® Connect™');
    expect(
      region('AAAI standards').getByText(
        /OpenID® and OpenID® Connect™ are trademarks .* of the OpenID Foundation/,
      ),
    ).toBeInTheDocument();
  });
});

describe('Trust page: AAAI providers', () => {
  it('shows Life Science Login like a Node, with its liaison', () => {
    render(<TrustPage />);
    const cards = region('AAAI providers').getAllByRole('article');
    expect(cards).toHaveLength(1);
    const card = within(cards[0]);
    expect(card.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Life Science Login',
    );
    expect(card.getByAltText('Life Science Login logo')).toHaveAttribute(
      'src',
      expect.stringContaining('ls-login.png'),
    );
    expect(card.getByAltText('Flag of European Union')).toBeInTheDocument();
    expect(card.getByText('Life Science-RI')).toBeInTheDocument();
    expect(card.getByText('Live')).toBeInTheDocument();
    expect(card.getByText('Provider liaison')).toBeInTheDocument();
    expect(card.getByText('Jan Pavlíček')).toBeInTheDocument();
    expect(
      card.getByRole('link', { name: 'lifescience-ri.eu' }),
    ).toHaveAttribute('href', 'https://lifescience-ri.eu/');
    expect(card.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'mailto:cloud-service@elixir-europe.org',
    );
  });
});
