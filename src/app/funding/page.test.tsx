import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import funding from '@/data/funding.json';
import {
  EU_EMBLEM,
  type Grant,
  grantLogo,
  grants,
  grantTitle,
  HORIZON_EUROPE,
  recipientLabel,
} from '@/lib/funding';
import FundingPage from './page';

// The grant cards, in display order
const cards = () => screen.getAllByRole('article');

const section = (card: HTMLElement, name: string) =>
  within(card.querySelector<HTMLElement>(`[data-section="${name}"]`)!);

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

  it('heads each card with a square logo, the short title and the period', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const grant = grants[index];
      const header = section(card, 'header');
      expect(header.getByRole('heading', { level: 3 }).textContent).toBe(
        grantTitle(grant),
      );
      expect(header.getByText(grant.formattedDuration)).toBeInTheDocument();
      const logo = header.getByRole('img');
      expect(logo).toHaveAttribute('alt', grantLogo(grant).alt);
      expect(logo.closest('[data-logo]')).toHaveAttribute('data-logo', 'large');
    });
  });

  it('shows the details and recipients of each grant', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const grant = grants[index];
      const details = Array.from(
        card.querySelectorAll('[data-section="detail"]'),
      ).map((row) => [
        row.querySelector('dt')!.textContent,
        row.querySelector('dd')!.textContent,
      ]);
      expect(details).toEqual([
        ['Project', grant.project],
        ['Grant type', grant.funder],
        ['Grant number', grant.grantNumber ?? '–Not listed'],
      ]);
      const contact = section(card, 'contact');
      expect(
        contact.getByText(recipientLabel(grant.recipients.length)),
      ).toBeTruthy();
      grant.recipients.forEach((name) =>
        expect(contact.getByText(name)).toBeTruthy(),
      );
    });
  });

  it('acknowledges funders where the data says how, else leaves it empty', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const { acknowledgement } = grants[index];
      const box = card.querySelector('[data-section="acknowledgement"]')!;
      if (acknowledgement) {
        expect(box).toHaveTextContent(acknowledgement.text);
      } else {
        expect(box).toBeEmptyDOMElement();
      }
    });
  });

  // Horizon Europe's grant agreement (article 17) asks for the emblem, the
  // funding statement and the disclaimer
  it('shows emblem, statement and disclaimer for Horizon Europe only', () => {
    render(<FundingPage />);
    cards().forEach((card, index) => {
      const emblem = section(card, 'acknowledgement').queryByAltText(
        'Funded by the European Union',
      );
      if (grants[index].category === HORIZON_EUROPE) {
        expect(emblem).toHaveAttribute('src', EU_EMBLEM.src);
        expect(card).toHaveTextContent(
          'Views and opinions expressed are however those of the author(s) only',
        );
        expect(grants[index].grantNumber).toBeTruthy();
      } else {
        expect(emblem).toBeNull();
      }
    });
  });

  it.each([
    ['2021', (g: Grant) => g.formattedDuration.includes('2021')],
    ['101131096', (g: Grant) => g.grantNumber === '101131096'],
    ['horizon europe', (g: Grant) => g.category === HORIZON_EUROPE],
    [
      'cordis',
      (g: Grant) => !!g.links?.some(({ label }) => label === 'CORDIS'),
    ],
  ])('finds grants by the texts on their card: %s', async (query, matches) => {
    render(<FundingPage />);
    await userEvent.setup().type(screen.getByRole('textbox'), query);
    expect(cards().map((card) => card.id)).toEqual(
      grants.filter(matches).map((g) => `grant-${g.id}`),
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
