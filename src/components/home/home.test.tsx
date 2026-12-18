import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GA4GH_DRIVER_PROJECT_URL } from '@/lib/site';
import { metadata } from '@/app/page';
import Home from '.';

// The globe needs WebGL, which jsdom lacks: keep the props it gets instead
const globeProps = vi.hoisted(() => [] as Record<string, unknown>[]);
vi.mock('../ui/globe-lazy', () => ({
  default: (props: Record<string, unknown>) => {
    globeProps.push(props);
    return null;
  },
}));
// MorphingText shows one of its texts at a time: render them all
vi.mock('../ui/morphing-text', () => ({
  MorphingText: ({ texts }: { texts: React.ReactNode[] }) => <div>{texts}</div>,
}));

describe('Home page', () => {
  it('shows the positioning above the mission, and no FAIR claim', () => {
    const { container } = render(<Home />);
    const positioning = screen.getByText(
      'A service of the ELIXIR Compute Platform · GA4GH Driver Project',
    );
    // Above the mission, not below it
    expect(
      positioning.compareDocumentPosition(
        screen.getByRole('heading', { level: 1 }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(container).not.toHaveTextContent(/FAIR|Findable|Reusable/);
  });

  it('shows the mission as the headline, then "Federating" and its words', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(
      /^Blueprints for standards-based compute federation in the life sciences\s*Federating/,
    );
    expect(heading).not.toHaveTextContent('Making Cloud Infrastructure');
  });

  it('federates Trust, Discovery, Orchestration and Governance, in royal blue and bright only in dark mode', () => {
    render(<Home />);
    const words = ['Trust', 'Discovery', 'Orchestration', 'Governance'].map(
      (text) => {
        const found = within(
          screen.getByRole('heading', { level: 1 }),
        ).getByText(text);
        return found;
      },
    );
    words.forEach((word) => {
      expect(word).toHaveClass('text-brand-royal');
      expect(word.className).toMatch(/\bdark:text-(?:brand-\w+|white)\b/);
      expect(word.className).not.toMatch(
        /(?:^|\s)text-brand-(?:orange|teal|olive)\b/,
      );
    });
    // In this order, after "Federating"
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Federating\s*Trust\s*Discovery\s*Orchestration\s*Governance$/,
    );
    // "Federating", not "Federated": the federation is work in progress
    expect(screen.queryByText(/Federated/)).toBeNull();
  });

  it('says the mission and the vision in search results and link previews', () => {
    expect(metadata.title).toEqual({
      absolute:
        'ELIXIR On-Cloud: blueprints for compute federation in the life sciences',
    });
    expect(metadata.description).toBe(
      'Blueprints for standards-based compute federation in the life sciences. Analyses travel to the data, wherever it lives – and its owners stay in control.',
    );
  });

  it('shows the vision as the subtitle', () => {
    render(<Home />);
    expect(
      screen.getByText(
        'Analyses travel to the data, wherever it lives – and its owners stay in control.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/A framework of services, tools, patterns/),
    ).toBeNull();
  });

  it('invites visitors to the three pillars, in the order of the header', () => {
    render(<Home />);
    expect(
      screen
        .getAllByRole('link', {
          name: /^(Browse the Toolkit|Explore Trust|Try the Testbed)$/,
        })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/toolkit', '/trust', '/testbed']);
    expect(screen.getByRole('link', { name: 'Explore Trust' })).toHaveAttribute(
      'href',
      '/trust',
    );
    expect(
      screen.getByRole('link', { name: 'Try the Testbed' }),
    ).toHaveAttribute('href', '/testbed');
    expect(
      screen.getByRole('link', { name: 'Browse the Toolkit' }),
    ).toHaveAttribute('href', '/toolkit');
    expect(screen.queryByRole('link', { name: /products/i })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Explore services' })).toBeNull();
  });

  it('links "contributors" above the globe to the Contributors page', () => {
    render(<Home />);
    const card = screen
      .getByRole('heading', { name: 'All over the world' })
      .closest('div')!;
    const link = within(card).getByRole('link', { name: 'contributors' });
    expect(link).toHaveAttribute('href', '/contributors');
    // The globe's canvas overlaps the text from sm up and would take the
    // clicks: the text has to sit above it
    const text = link.closest('p')!;
    expect(text).toHaveClass('relative', 'z-10');
  });

  it('describes the project focus without a separate title', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { name: 'Project focus' });
    const section = heading.closest('section')!;
    // Only the "Project focus" label is a heading
    expect(
      Array.from(section.querySelectorAll('h1, h2, h3, h4, h5, h6')),
    ).toEqual([heading]);
    expect(section).toHaveTextContent(
      /^Project focusA GA4GH Driver Project since its inception in 2020, ELIXIR On-Cloud \(formerly known as “ELIXIR Cloud & AAI”\) has brought together .* a seamless Federation of Federations for research infrastructures worldwide\./,
    );
    expect(
      screen.getByRole('link', { name: 'GA4GH Driver Project' }),
    ).toHaveAttribute('href', GA4GH_DRIVER_PROJECT_URL);
    // The old page (".../elixir-cloud-and-aai-for-human-data/") is gone
    expect(GA4GH_DRIVER_PROJECT_URL).toBe(
      'https://www.ga4gh.org/driver_project/elixir-cloud-and-aai/',
    );
  });

  it('shows the four commitments with their qualifiers and icons, in order', () => {
    render(<Home />);
    const list = screen.getByRole('list', { name: 'Commitments' });
    const items = within(list).getAllByRole('listitem');
    expect(
      // Not headings: the section has only its label as a heading
      items.map((item) =>
        Array.from(item.querySelectorAll('p')).map((p) => p.textContent),
      ),
    ).toEqual([
      ['Open-source', 'permissive · no copyleft'],
      ['Standards-based', 'GA4GH · OIDC/OAuth'],
      ['Vendor-agnostic', 'any cloud · any implementation'],
      ['Agent-ready', 'open specs · discoverable services'],
    ]);
    // Two columns where there is room: a 2 x 2 grid
    expect(list).toHaveClass('sm:grid-cols-2');
    items.forEach((item) => {
      const icon = item.querySelector('svg');
      expect(icon).not.toBeNull();
      // Decorative: the title says it
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
    // The old value propositions are gone
    expect(screen.queryByText('Standards first and cloud native.')).toBeNull();
  });

  it('shows the globe turning by itself, without photos or interaction', () => {
    globeProps.length = 0;
    render(<Home />);
    expect(globeProps.length).toBeGreaterThan(0);
    const props = globeProps.at(-1)!;
    // The photos are on the Contributors page
    expect(props.markers ?? []).toEqual([]);
    expect(props.config).toMatchObject({ enableRotate: false });
    expect(
      (props.config as { autoRotateSpeed: number }).autoRotateSpeed,
    ).toBeGreaterThan(0);
  });
});
