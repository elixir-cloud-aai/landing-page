import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import standardsData from '@/data/standards.json';
import {
  StandardCard,
  StandardCatalog,
  standardFilterOptions,
} from './standard-card';
import type { Standard } from './types';

const base: Standard = {
  id: 'example',
  name: 'Example Standard',
  tagline: 'One line about it',
  blurb: 'What it is and how we use it.',
  features: ['First point', 'Second point', 'Third point'],
  tags: ['Authorisation', 'IETF'],
  specUrl: 'https://example.org/spec',
  repoUrl: null,
  docsUrl: null,
  logo: null,
  contact: null,
};

const standards = standardsData.standards as Standard[];

const card = () => within(screen.getByRole('article'));

// Filters live in the URL; start every test unfiltered
afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('StandardCard', () => {
  it('shows only "Open standard" without code or docs', () => {
    render(<StandardCard standard={base} />);
    expect(card().getByRole('heading', { level: 3 })).toHaveTextContent(
      'Example Standard',
    );
    expect(card().getAllByRole('link')).toHaveLength(1);
    expect(card().getByRole('link', { name: /Open standard/ })).toHaveAttribute(
      'href',
      'https://example.org/spec',
    );
    expect(screen.getByRole('article')).toHaveAttribute('id', 'example');
  });

  it('adds Docs and Code where they exist', () => {
    render(
      <StandardCard
        standard={{
          ...base,
          repoUrl: 'https://github.com/example/example',
          docsUrl: 'https://example.org/docs',
        }}
      />,
    );
    expect(
      card().getByRole('link', { name: 'Example Standard source code' }),
    ).toHaveAttribute('href', 'https://github.com/example/example');
    expect(
      card().getByRole('link', { name: 'Example Standard documentation' }),
    ).toHaveAttribute('href', 'https://example.org/docs');
  });

  it('shows the initials without a logo, and the logo with one', () => {
    const { unmount } = render(<StandardCard standard={base} />);
    expect(card().queryByRole('img')).toBeNull();
    expect(card().getByText('ES')).toBeInTheDocument();
    unmount();
    render(
      <StandardCard standard={{ ...base, logo: '/standards/example.svg' }} />,
    );
    expect(card().getByAltText('Example Standard logo')).toHaveAttribute(
      'src',
      expect.stringContaining('example.svg'),
    );
    expect(card().queryByText('ES')).toBeNull();
  });

  it('shows its tags and points, and no status or software parts', () => {
    render(<StandardCard standard={base} />);
    base.tags.forEach((tag) => expect(card().getByText(tag)).toBeVisible());
    base.features.forEach((feature) =>
      expect(card().getByText(feature)).toBeInTheDocument(),
    );
    expect(card().queryByText('Service owner')).toBeNull();
    expect(card().queryByText('About the software')).toBeNull();
    expect(card().queryByText('Live')).toBeNull();
  });

  it('names the editor, or "External"', () => {
    const { unmount } = render(<StandardCard standard={base} />);
    expect(card().getByText('Editor')).toBeInTheDocument();
    expect(card().getByText('External')).toBeInTheDocument();
    unmount();
    render(
      <StandardCard
        standard={{
          ...base,
          contact: {
            name: 'Ada Lovelace',
            email: 'ada@example.org',
            image: null,
          },
        }}
      />,
    );
    expect(
      card().getByRole('link', { name: 'Contact Ada Lovelace' }),
    ).toHaveAttribute('href', 'mailto:ada@example.org');
    expect(card().getByText('Ada Lovelace')).toBeInTheDocument();
    expect(card().queryByText('External')).toBeNull();
  });
});

describe('standardFilterOptions', () => {
  it('lists the purposes first, then the others by count and name', () => {
    const options = standardFilterOptions([
      { ...base, id: 'a', tags: ['IETF', 'Tokens'] },
      { ...base, id: 'b', tags: ['AARC', 'Authentication'] },
      { ...base, id: 'c', tags: ['IETF', 'Authentication'] },
    ]);
    expect(options.map((o) => [o.label, o.count])).toEqual([
      ['Authentication', 2],
      ['Tokens', 1],
      ['IETF', 2],
      ['AARC', 1],
    ]);
    expect(options[0].value).toBe('authentication');
  });
});

describe('StandardCatalog', () => {
  const titles = () =>
    screen
      .queryAllByRole('article')
      .map((a) => within(a).getByRole('heading', { level: 3 }).textContent);

  it('lists all standards in the order of the data file', () => {
    render(<StandardCatalog standards={standards} />);
    expect(titles()).toEqual(standards.map((s) => s.name));
  });

  it('searches names, texts and tags', async () => {
    const user = userEvent.setup();
    render(<StandardCatalog standards={standards} />);
    await user.type(screen.getByRole('searchbox'), 'openid foundation');
    expect(titles()).toEqual(
      standards
        .filter((s) => s.tags.includes('OpenID Foundation'))
        .map((s) => s.name),
    );
    // A phrase of one standard's name, tagline and blurb each, in no tag
    for (const [query, name] of [
      ['jwt access', 'JWT access tokens'],
      ['bearer access tokens for every', 'OAuth 2.0'],
      ['eduperson_entitlement claim', 'AARC-G002'],
    ]) {
      await user.clear(screen.getByRole('searchbox'));
      await user.type(screen.getByRole('searchbox'), query);
      expect(titles(), query).toEqual([name]);
    }
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'no such standard');
    expect(titles()).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(titles()).toHaveLength(standards.length);
  });

  it('filters by tag and keeps the filter in the URL', async () => {
    const user = userEvent.setup();
    render(<StandardCatalog standards={standards} />);
    await user.click(screen.getByRole('button', { name: /^Tokens/ }));
    expect(titles()).toEqual(
      standards.filter((s) => s.tags.includes('Tokens')).map((s) => s.name),
    );
    expect(window.location.search).toBe('?filter=tokens');
  });
});
