import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Contributor } from '@/lib/contributors';
import { ContributorCard } from './contributor-card';

const jane: Contributor = {
  name: 'Jane Doe',
  email: '[jane@example.org](mailto:jane@example.org)',
  linkedin: 'https://www.linkedin.com/in/jane-doe',
  github: 'https://github.com/jane-doe',
  // The example iD of ORCID's documentation
  orcid: 'https://orcid.org/0000-0002-1825-0097',
};

const ORCID_NAME = 'ORCID iD of Jane Doe (unauthenticated)';

// Accessible name, text of the tooltip, target
const BUTTONS = [
  ['Email Jane Doe', 'Email', 'mailto:jane@example.org'],
  ['Jane Doe on LinkedIn', 'LinkedIn', jane.linkedin!],
  ['Jane Doe on GitHub', 'GitHub', jane.github!],
  [ORCID_NAME, 'ORCID iD (unauthenticated)', jane.orcid!],
] as const;

describe('buttons of a contributor card', () => {
  it('are four logomarks with accessible names, ORCID last', () => {
    render(<ContributorCard person={jane} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual(
      BUTTONS.map(([name]) => name),
    );
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      BUTTONS.map(([, , href]) => href),
    );
    links.forEach((link) => {
      // No text: four labelled buttons don't fit on one line of the card
      expect(link.textContent).toBe('');
      // A touch target of 44 px
      expect(link).toHaveClass('h-11', 'w-11');
    });
  });

  it('open the websites, not the email, in a new tab', () => {
    render(<ContributorCard person={jane} />);
    const [email, ...sites] = screen.getAllByRole('link');
    expect(email).not.toHaveAttribute('target');
    sites.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it.each([null, undefined])('have no ORCID where it is %s', (orcid) => {
    render(<ContributorCard person={{ ...jane, orcid }} />);
    expect(screen.getAllByRole('link')).toHaveLength(3);
    expect(screen.queryByRole('link', { name: /ORCID/ })).toBeNull();
  });

  // Black in light mode, white in dark mode; decorative, as the links have
  // names
  it.each([
    [
      'Jane Doe on LinkedIn',
      '/linkedin/InBug-Black.png',
      '/linkedin/InBug-White.png',
    ],
    [
      'Jane Doe on GitHub',
      '/github/GitHub_Invertocat_Black.svg',
      '/github/GitHub_Invertocat_White.svg',
    ],
    [
      ORCID_NAME,
      '/orcid/ORCID-iD_icon_unauth_BW_vector.svg',
      '/orcid/ORCID-iD_icon_unauth_reversed_vector.svg',
    ],
  ])("%s: shows the brand's own files", (name, black, white) => {
    render(<ContributorCard person={jane} />);
    const icons = Array.from(
      screen.getByRole('link', { name }).querySelectorAll('img'),
    );
    expect(icons.map((icon) => icon.getAttribute('src'))).toEqual([
      black,
      white,
    ]);
    icons.forEach((icon) => expect(icon).toHaveAttribute('alt', ''));
    expect(icons[0]).toHaveClass('dark:hidden');
    expect(icons[1]).toHaveClass('hidden', 'dark:block');
  });

  it('show the envelope in the same black and white', () => {
    render(<ContributorCard person={jane} />);
    expect(
      screen.getByRole('link', { name: 'Email Jane Doe' }).querySelector('svg'),
    ).toHaveClass('text-black', 'dark:text-white');
  });

  it.each(BUTTONS)('%s: shows "%s" on hover', async (name, text) => {
    const user = userEvent.setup();
    render(<ContributorCard person={jane} />);
    expect(screen.queryByText(text)).toBeNull();
    const link = screen.getByRole('link', { name });
    await user.hover(link);
    expect(await screen.findByText(text)).toBeInTheDocument();
    await user.unhover(link);
    await waitFor(() => expect(screen.queryByText(text)).toBeNull());
  });

  it('show their text on keyboard focus, until Escape', async () => {
    const user = userEvent.setup();
    render(<ContributorCard person={jane} />);
    for (const [name, text] of BUTTONS) {
      await user.tab();
      expect(screen.getByRole('link', { name })).toHaveFocus();
      expect(await screen.findByText(text)).toBeInTheDocument();
    }
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText(BUTTONS[3][1])).toBeNull());
  });

  it('are missing for people without links', () => {
    render(<ContributorCard person={{ name: 'Jane Doe' }} />);
    const bar = screen
      .getByRole('article')
      .querySelector<HTMLElement>('[data-section="buttons"]')!;
    expect(within(bar).queryByRole('link')).toBeNull();
  });
});

describe('tags of a contributor card', () => {
  const busy: Contributor = {
    name: 'Jane Doe',
    active: true,
    roles: [
      'ELIXIR Hub',
      'ELIXIR Compute Platform: Coordinator',
      'ELIXIR Tools Platform: Coordinator',
      'ELIXIR EOSC Coordinator',
    ],
  };
  const shown = () => screen.getAllByTestId('tag').map((t) => t.textContent);
  const toggle = () =>
    screen.getByRole('button', { name: /roles of Jane Doe$/ });

  it('need no "More..." where they fit', () => {
    render(
      <ContributorCard person={{ ...busy, roles: busy.roles!.slice(0, 2) }} />,
    );
    expect(shown()).toEqual(['Active', 'ELIXIR Compute Platform: Coordinator']);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('show the rest with "More...", a button apart from the tags', async () => {
    const user = userEvent.setup();
    render(<ContributorCard person={busy} />);
    const all = ['Active', ...busy.roles!.slice(1)];
    expect(shown().length).toBeLessThan(all.length);
    expect(shown()).toEqual(all.slice(0, shown().length));

    const button = toggle();
    expect(button).toHaveTextContent(/^More\.\.\./);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button.closest('[data-testid="tag"]')).toBeNull();
    const list = document.getElementById(
      button.getAttribute('aria-controls')!,
    )!;
    expect(within(list).getAllByTestId('tag')).toHaveLength(shown().length);
    expect(list).not.toContainElement(button);

    await user.click(button);
    expect(shown()).toEqual(all);
    expect(toggle()).toHaveTextContent(/^Less/);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  // Fits the two lines of a card in three columns, not the narrower ones
  it('hide a tag only where the cards are too narrow for it', async () => {
    const user = userEvent.setup();
    render(
      <ContributorCard
        person={{
          ...busy,
          name: 'Alex Kanitz',
          roles: [
            'ELIXIR Compute Platform: WP4 Lead',
            'GA4GH Driver Project Champion',
          ],
        }}
      />,
    );
    const last = screen.getByText('GA4GH Driver Project Champion');
    const button = screen.getByRole('button', { name: /^More/ });
    expect(last).toHaveClass('hidden', 'xl:inline-flex');
    expect(button).toHaveClass('xl:hidden');
    await user.click(button);
    expect(last).not.toHaveClass('hidden');
  });

  it('open and close by keyboard, keeping the focus', async () => {
    const user = userEvent.setup();
    render(<ContributorCard person={busy} />);
    const before = shown();
    await user.tab();
    expect(toggle()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(shown()).toHaveLength(4);
    expect(toggle()).toHaveFocus();
    await user.keyboard(' ');
    expect(shown()).toEqual(before);
    expect(toggle()).toHaveFocus();
  });
});
