import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Footer from '@/components/footer';
import NavBar from '@/components/navbar';
import { BRAND_RELEASES_URL, DOCS_HUB_URL } from '@/lib/site';
import FundingPage from './funding/page';
import PrivacyPage from './privacy/page';
import TestbedPage from './testbed/page';
import ToolkitPage from './toolkit/page';
import TrustPage from './trust/page';
import ProjectsPage from './projects/page';
import nextConfig from '../../next.config.js';
import { version } from '../../package.json';

vi.mock('next/navigation', () => ({ usePathname: () => '/testbed' }));

// Smoke tests: every page renders without crashing and shows its heading.
describe.each([
  ['Toolkit', ToolkitPage, /Toolkit/],
  ['Trust', TrustPage, /Trust/],
  ['Projects', ProjectsPage, /Explore the/],
  ['Funding', FundingPage, /Gratitude to our/],
  ['Privacy', PrivacyPage, /Privacy policy/],
])('%s page', (_, Page, heading) => {
  it('renders its main heading', () => {
    render(<Page />);
    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument();
  });
});

describe('NavBar', () => {
  const renderNavBar = () =>
    render(
      <NavBar
        mounted
        setShowBanner={() => {}}
        showBanner={false}
        theme="light"
        toggleDarkMode={() => {}}
      />,
    );

  const navLabels = () =>
    within(screen.getByRole('navigation', { name: 'Main' }))
      .getAllByRole('link')
      .map((link) => link.textContent?.trim());

  it('shows only Toolkit, Trust, Testbed and Docs, in that order', () => {
    renderNavBar();
    expect(navLabels()).toEqual(['Toolkit', 'Trust', 'Testbed', 'Docs']);
  });

  it('links the docs and marks the current page', () => {
    renderNavBar();
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: /Docs/ })).toHaveAttribute(
      'href',
      DOCS_HUB_URL,
    );
    expect(nav.getByRole('link', { name: 'Testbed' })).toHaveAttribute(
      'href',
      '/testbed',
    );
    expect(nav.getByRole('link', { name: 'Toolkit' })).toHaveAttribute(
      'href',
      '/toolkit',
    );
    expect(nav.getByRole('link', { name: 'Trust' })).toHaveAttribute(
      'href',
      '/trust',
    );
    expect(nav.getByRole('link', { name: 'Testbed' })).toHaveClass(
      'bg-muted',
      'text-foreground',
    );
  });
});

describe('NavBar logo', () => {
  it('is the lockup, day in light mode and night in dark mode', () => {
    render(
      <NavBar
        mounted
        setShowBanner={() => {}}
        showBanner={false}
        theme="light"
        toggleDarkMode={() => {}}
      />,
    );
    const sources = screen
      .getAllByAltText('ELIXIR On-Cloud')
      .map((logo) => [logo.getAttribute('src'), logo.className]);
    expect(sources).toEqual(
      expect.arrayContaining([
        [
          expect.stringContaining('lockup-day-trimmed.png'),
          expect.stringContaining('dark:hidden'),
        ],
        [
          expect.stringContaining('lockup-night-trimmed.png'),
          expect.stringContaining('dark:block'),
        ],
      ]),
    );
  });
});

// The three pillars: the brand's headline highlight on their name
describe.each([
  ['Toolkit', ToolkitPage],
  ['Trust', TrustPage],
  ['Testbed', TestbedPage],
])('%s page title', (name, Page) => {
  it('highlights the pillar', () => {
    render(<Page />);
    expect(
      screen
        .getByRole('heading', { level: 1 })
        .querySelector('.headline-highlight'),
    ).toHaveTextContent(new RegExp(`^${name}$`));
  });
});

describe('Footer', () => {
  const PROMOTION_MATERIALS = 'Promotion materials';
  const column = (name: string) =>
    within(screen.getByRole('navigation', { name }))
      .getAllByRole('link')
      .map((link) => link.textContent?.trim());

  it('shows the night lockup on its royal blue background', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('footer')).toHaveClass('bg-brand-royal');
    expect(screen.getByAltText('ELIXIR On-Cloud')).toHaveAttribute(
      'src',
      expect.stringContaining('lockup-night-trimmed.png'),
    );
  });

  it('aligns Explore with the header and leaves out News', () => {
    render(<Footer />);
    expect(column('Explore')).toEqual([
      'Toolkit',
      'Trust',
      'Testbed',
      'Documentation',
    ]);
    expect(column('Community')).toEqual([
      'Contributors',
      'Funding',
      PROMOTION_MATERIALS,
    ]);
  });

  it('links the latest promotion materials once', () => {
    render(<Footer />);
    const links = screen.getAllByRole('link', { name: PROMOTION_MATERIALS });
    expect(links).toHaveLength(1);
    // The releases page, not a fixed tag, so the link follows new releases
    expect(BRAND_RELEASES_URL).toBe(
      'https://github.com/elixir-cloud-aai/brand/releases',
    );
    expect(links[0]).toHaveAttribute('href', BRAND_RELEASES_URL);
  });

  it('marks external links with the symbol of "Docs" in the header', () => {
    render(<Footer />);
    ['Promotion materials', 'Documentation'].forEach((name) => {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.querySelector('svg.lucide-external-link')).not.toBeNull();
    });
    // Links within the site have none
    expect(
      screen
        .getByRole('link', { name: 'Contributors' })
        .querySelector('svg.lucide-external-link'),
    ).toBeNull();
  });

  it('states the mission under the logo', () => {
    render(<Footer />);
    expect(
      screen.getByText(
        'Blueprints for standards-based compute federation in the life sciences.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Federated/)).toBeNull();
  });

  it('links the privacy policy and offers cookie settings', () => {
    render(<Footer />);
    expect(
      screen.getByRole('link', { name: 'Privacy policy' }),
    ).toHaveAttribute('href', '/privacy');
    expect(
      screen.getByRole('button', { name: 'Cookie settings' }),
    ).toBeInTheDocument();
  });
});

describe('Footer version', () => {
  it('shows the version of package.json and links its release', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: `v${version}` });
    expect(link).toHaveAttribute(
      'href',
      `https://github.com/elixir-cloud-aai/landing-page/releases/tag/v${version}`,
    );
    expect(link.parentElement).toHaveTextContent(
      `© ${new Date().getFullYear()} ELIXIR On-Cloud · Apache-2.0 · v${version}`,
    );
  });

  it('gets the version from package.json in the build', () => {
    expect(nextConfig.env?.SITE_VERSION).toBe(version);
  });
});

describe('Projects page', () => {
  // Covers from the brand kit are logos: shown whole on paper, not cropped
  it('shows brand kit covers whole', () => {
    render(<ProjectsPage />);
    const covers = screen
      .getAllByRole('img')
      .filter((img) => img.getAttribute('src')?.startsWith('/brand/'));
    expect(covers.length).toBeGreaterThan(0);
    covers.forEach((img) => {
      expect(img).toHaveClass('object-contain', 'bg-brand-paper');
      expect(img).not.toHaveClass('object-cover');
    });
  });
});
