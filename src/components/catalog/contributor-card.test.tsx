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

  // One for each colour mode; decorative, as the link has a name
  it("show ORCID's own icon files", () => {
    render(<ContributorCard person={jane} />);
    const icons = screen
      .getByRole('link', { name: ORCID_NAME })
      .querySelectorAll('img');
    expect(
      Array.from(icons).map((icon) => [
        icon.getAttribute('src'),
        icon.getAttribute('alt'),
      ]),
    ).toEqual([
      ['/orcid/ORCID-iD_icon_unauth_BW_vector.svg', ''],
      ['/orcid/ORCID-iD_icon_unauth_reversed_vector.svg', ''],
    ]);
    expect(icons[0]).toHaveClass('dark:hidden');
    expect(icons[1]).toHaveClass('hidden', 'dark:block');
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

  it('leave an empty bar for people without links', () => {
    render(<ContributorCard person={{ name: 'Jane Doe' }} />);
    const bar = screen
      .getByRole('article')
      .querySelector<HTMLElement>('[data-section="buttons"]')!;
    expect(within(bar).queryByRole('link')).toBeNull();
  });
});
