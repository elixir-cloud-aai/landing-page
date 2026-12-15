import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import funding from '@/data/funding.json';
import {
  grants,
  grantSubtitle,
  grantTags,
  grantTitle,
  PROGRAMMES,
  recipientLabel,
} from '@/lib/funding';
import FundingPage from './page';

// The grant cards, in display order
const cards = () => screen.getAllByRole('article');

describe('Funding page', () => {
  it('shows the stats in order, capitalized like the rest of the site', () => {
    render(<FundingPage />);
    const labels = screen
      .getAllByTestId('stat')
      .map((stat) => stat.lastChild?.textContent);
    expect(labels).toEqual(['Total grants', 'ELIXIR grants', 'GSoC projects']);
    const count = (category: string) =>
      funding.filter((grant) => grant.category === category).length;
    const values = screen
      .getAllByTestId('stat')
      .map((stat) => stat.firstChild?.textContent);
    expect(values).toEqual(
      [funding.length, count('ELIXIR'), count('Google Summer of Code')].map(
        String,
      ),
    );
  });

  it('offers one filter per programme', () => {
    render(<FundingPage />);
    const filters = within(screen.getByRole('group', { name: 'Filter' }))
      .getAllByRole('button')
      .map((button) => button.firstChild?.textContent);
    expect(filters).toEqual([
      'ELIXIR',
      'Google Summer of Code',
      'Horizon Europe',
    ]);
  });

  it('sorts grants by end date, start date and name', () => {
    render(<FundingPage />);
    const titles = cards().map(
      (card) => within(card).getByRole('heading', { level: 3 }).textContent,
    );
    expect(titles).toEqual(grants.map(grantTitle));
    expect(titles).toHaveLength(funding.length);
  });

  it('heads each card with the programme logo, title and subtitle', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const grant = grants[index];
      const header = within(
        card.querySelector('[data-section="header"]') as HTMLElement,
      );
      expect(header.getByRole('heading', { level: 3 }).textContent).toBe(
        grantTitle(grant),
      );
      expect(header.getByText(grantSubtitle(grant))).toBeInTheDocument();
      const programme = PROGRAMMES.find((p) => p.name === grant.category)!;
      expect(header.getByRole('img').getAttribute('alt')).toBe(
        programme.alt ?? `${grant.category} logo`,
      );
    });
  });

  it('shows the period, tags and recipients of each grant', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const grant = grants[index];
      const section = (name: string) =>
        within(card.querySelector(`[data-section="${name}"]`) as HTMLElement);
      expect(section('period').getByText(grant.formattedDuration)).toBeTruthy();
      expect(
        section('tags')
          .getAllByTestId('tag')
          .map((tag) => tag.textContent),
      ).toEqual(grantTags(grant));
      expect(
        section('contact').getByText(recipientLabel(grant.recipients.length)),
      ).toBeTruthy();
      grant.recipients.forEach((name) =>
        expect(section('contact').getByText(name)).toBeTruthy(),
      );
    });
  });

  // EU visual identity: the emblem with "Funded by the European Union",
  // unmodified, in a tile wide enough for it
  it('shows the EU emblem with its funding statement for ELIXIR-STEERS', () => {
    render(<FundingPage />);
    const card = cards().find(
      (c) =>
        within(c).getByRole('heading', { level: 3 }).textContent ===
        'ELIXIR-STEERS',
    )!;
    const logo = within(card).getByAltText('Funded by the European Union');
    expect(logo).toHaveAttribute('src', '/eu-funded-en.png');
    expect(logo.closest('[data-logo]')).toHaveAttribute('data-logo', 'wide');
  });

  it('finds grants by the year on their card', async () => {
    render(<FundingPage />);
    await userEvent.setup().type(screen.getByRole('textbox'), '2021');
    expect(
      cards().map(
        (card) => within(card).getByRole('heading', { level: 3 }).textContent,
      ),
    ).toEqual(
      grants.filter((g) => grantTags(g).includes('2021')).map(grantTitle),
    );
  });

  it('puts the cards on the card system', () => {
    render(<FundingPage />);
    cards().forEach((card) => {
      expect(card).toHaveAttribute('data-card-layout', 'funding');
      expect(card.parentElement).toHaveAttribute('data-card-grid', '3');
    });
  });
});
