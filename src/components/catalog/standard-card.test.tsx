import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StandardCard } from './standard-card';
import type { Standard } from './types';

const base: Standard = {
  id: 'example',
  name: 'Example Standard',
  tagline: 'One line about it',
  blurb: 'What it is and how we use it.',
  features: ['First point', 'Second point'],
  specUrl: 'https://example.org/spec',
  repoUrl: null,
  docsUrl: null,
  logo: null,
};

const card = () => within(screen.getByRole('article'));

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

  it('adds Code and Docs where they exist', () => {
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

  it('has no owner, Node, status or software parts', () => {
    render(<StandardCard standard={base} />);
    expect(card().queryByText('Service owner')).toBeNull();
    expect(card().queryByText('About the software')).toBeNull();
    expect(card().queryByText('Live')).toBeNull();
    expect(card().queryByText(/coming soon/)).toBeNull();
    base.features.forEach((feature) =>
      expect(card().getByText(feature)).toBeInTheDocument(),
    );
  });
});
