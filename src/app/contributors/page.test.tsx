import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import contributorData from '@/data/contributor.json';
import { visibleTagCount } from '@/lib/card-text';
import {
  affiliation,
  type Contributor,
  contributors,
  isActive,
  isELIXIR,
  isExternal,
  isGSoC,
  isLead,
  isOSS,
  nodesRepresented,
  roles,
  sortContributors,
  tags,
} from '@/lib/contributors';
import { BATCH } from '@/components/catalog/load-on-scroll';
import { scrollToEnd, stubScrolling } from '@/test/scroll';
import ContributorsPage from './page';

// The globe needs WebGL, which jsdom lacks
vi.mock('@/components/ui/globe-lazy', () => ({
  default: ({
    markers,
    onMarkerClick,
  }: {
    markers: { label: string }[];
    onMarkerClick: (marker: { label: string }) => void;
  }) => (
    <button onClick={() => onMarkerClick(markers[markers.length - 1])}>
      {`Marker of ${markers[markers.length - 1].label}`}
    </button>
  ),
}));

// The tags on a card before "More..." (with three columns; jsdom has no widths)
const shownTags = (person: Contributor) =>
  tags(person).slice(0, visibleTagCount(tags(person), 'wide'));

const tagTexts = (tile: Pick<typeof screen, 'getAllByTestId'>) =>
  tile.getAllByTestId('tag').map((tag) => tag.textContent);

// Filters live in the URL; start every test unfiltered
afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const tiles = () => screen.getAllByRole('article');

const tileOf = (name: string) =>
  tiles().find(
    (tile) =>
      within(tile).getByRole('heading', { level: 3 }).textContent === name,
  )!;

// The first matching contributor; `firstPage`: in the first batch,
// shown before scrolling, without filters
const find = (test: (person: Contributor) => boolean, firstPage = true) => {
  const person = (firstPage ? contributors.slice(0, BATCH) : contributors).find(
    test,
  );
  if (!person) {
    throw new Error('No contributor in the data matches the test');
  }
  return person;
};

describe('Contributors page on scroll', () => {
  beforeEach(stubScrolling);
  beforeEach(() => window.history.replaceState({ __NA: true }, '', '/'));
  const names = () =>
    tiles().map(
      (tile) => within(tile).getByRole('heading', { level: 3 }).textContent,
    );
  const all = contributors.map((person) => person.name);

  it.each(['Grid view', 'List view'])('loads all in the %s', async (view) => {
    render(<ContributorsPage />);
    await userEvent.setup().click(screen.getByRole('button', { name: view }));
    expect(names()).toEqual(all.slice(0, BATCH));
    expect(screen.queryByRole('button', { name: /load more/i })).toBeNull();
    for (let i = 1; i < all.length / BATCH; i += 1) {
      scrollToEnd();
    }
    expect(names()).toEqual(all);
  });

  it('searches everyone, and starts again from the first batch', async () => {
    const user = userEvent.setup();
    render(<ContributorsPage />);
    scrollToEnd();
    const search = screen.getByPlaceholderText('Search contributors...');
    await user.type(search, all[all.length - 1]);
    expect(names()).toEqual(all.slice(-1));
    await user.clear(search);
    expect(names()).toEqual(all.slice(0, BATCH));
  });

  it('comes back with the search, the view and the loaded cards', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ContributorsPage />);
    await user.click(screen.getByRole('button', { name: 'List view' }));
    await user.type(
      screen.getByPlaceholderText('Search contributors...'),
      'contributor',
    );
    scrollToEnd();
    const before = names();
    expect(before.length).toBeGreaterThan(BATCH);
    // Following a link saves the state
    await user.click(document.body);
    unmount();
    render(<ContributorsPage />);
    expect(names()).toEqual(before);
    expect(screen.getByPlaceholderText('Search contributors...')).toHaveValue(
      'contributor',
    );
    expect(tiles()[0]).not.toHaveAttribute('data-card-layout');
  });

  it('loads up to the contributor picked on the globe', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<ContributorsPage />);
    const marker = screen.getByRole('button', { name: /^Marker of/ });
    const name = marker.textContent!.replace('Marker of ', '');
    expect(names()).not.toContain(name);
    await userEvent.setup().click(marker);
    expect(names()).toContain(name);
    expect(names().length % BATCH === 0 || names().length === all.length).toBe(
      true,
    );
    // Only for this pick: another search starts again from the first batch
    const search = screen.getByPlaceholderText('Search contributors...');
    fireEvent.change(search, { target: { value: 'a' } });
    fireEvent.change(search, { target: { value: '' } });
    expect(names()).toEqual(all.slice(0, BATCH));
  });
});

describe('Contributors page', () => {
  it('shows the stats, with the ELIXIR Nodes represented', () => {
    render(<ContributorsPage />);
    const stats = screen.getAllByTestId('stat').map((stat) => ({
      value: stat.firstChild?.textContent,
      label: stat.lastChild?.textContent,
    }));
    expect(stats.map((stat) => stat.label)).toEqual([
      'Contributors',
      'OSS contributors',
      'ELIXIR Nodes represented',
    ]);
    expect(stats[2].value).toBe(String(nodesRepresented(contributors).length));
  });

  it('offers the ELIXIR, OSS, External, GSoC, Lead and Active filters', () => {
    render(<ContributorsPage />);
    const filters = within(screen.getByRole('group', { name: 'Filter' }))
      .getAllByRole('button')
      .map((button) => button.firstChild?.textContent);
    expect(filters).toEqual([
      'ELIXIR',
      'OSS',
      'External',
      'GSoC',
      'Lead',
      'Active',
    ]);
  });

  it('sorts contributors by name', () => {
    render(<ContributorsPage />);
    const names = tiles().map(
      (tile) => within(tile).getByRole('heading', { level: 3 }).textContent,
    );
    const sorted = sortContributors(contributorData as Contributor[]).map(
      (person) => person.name,
    );
    expect(names).toEqual(sorted.slice(0, names.length));
  });

  it('subtitles ELIXIR Node members with the Node and its flag', () => {
    render(<ContributorsPage />);
    const person = find(isELIXIR);
    const tile = within(tileOf(person.name));
    const { label, flag } = affiliation(person);
    expect(tile.getByTestId('affiliation').textContent).toBe(label);
    expect(tile.getByAltText(`Flag of ${label}`).getAttribute('src')).toContain(
      `/flags/${flag}.svg`,
    );
  });

  it.each([
    ['OSS contributor', 'oss', (p: Contributor) => isOSS(p) && !isELIXIR(p)],
    ['External contributor', 'external', isExternal],
  ])('subtitles others as "%s", without a flag', (label, filter, test) => {
    // Filtered, so that the person is on the first page
    window.history.replaceState(null, '', `/contributors?filter=${filter}`);
    render(<ContributorsPage />);
    const person = find(test, false);
    const tile = within(tileOf(person.name));
    expect(tile.getByTestId('affiliation').textContent).toBe(label);
    expect(tile.queryByAltText(/^Flag of/)).toBeNull();
  });

  it('lists roles as one tag list, without a title or affiliations', () => {
    render(<ContributorsPage />);
    const person = find((p) => roles(p).length > 0 && !!affiliation(p).flag);
    const tile = within(tileOf(person.name));
    expect(tagTexts(tile)).toEqual(shownTags(person));
    expect(tile.queryByText('Roles')).toBeNull();
  });

  it('tags leads with "Lead", and has no separate GSoC badge', () => {
    render(<ContributorsPage />);
    const lead = find(isLead);
    expect(
      within(tileOf(lead.name))
        .getAllByTestId('tag')
        .map((tag) => tag.textContent),
    ).toContain('Lead');
    const gsoc = find(isGSoC);
    // The GSoC roles say it, e.g. "GSoC '21 Contributor"
    expect(within(tileOf(gsoc.name)).queryByText(/^GSoC$/)).toBeNull();
  });

  // Who is active is uniqueg's to record (`active` in contributor.json)
  it('tags only contributors marked active with "Active"', () => {
    render(<ContributorsPage />);
    contributors.slice(0, 20).forEach((person) => {
      const tag = within(tileOf(person.name)).queryByText('Active');
      expect(tag !== null, person.name).toBe(isActive(person));
    });
  });

  it('lists the active contributors with the "Active" filter', async () => {
    window.history.replaceState(null, '', '/contributors?filter=active');
    render(<ContributorsPage />);
    const active = contributors.filter(isActive);
    expect(active.length).toBeGreaterThan(0);
    expect(screen.getByText(/^Showing/)).toHaveTextContent(
      `Showing ${active.length} of ${contributors.length} people.`,
    );
    tiles().forEach((tile) =>
      expect(within(tile).getAllByTestId('tag')[0]).toHaveTextContent('Active'),
    );
  });

  // All four, where the data has them; also with the list view
  it.each(['Grid view', 'List view'])(
    'links email, LinkedIn, GitHub and ORCID in the %s',
    async (view) => {
      const person = find(
        (p) => !!p.email && !!p.linkedin && !!p.github && !!p.orcid,
        false,
      );
      const user = userEvent.setup();
      render(<ContributorsPage />);
      await user.click(screen.getByRole('button', { name: view }));
      // Beyond the first page: searched for
      await user.click(screen.getByPlaceholderText('Search contributors...'));
      await user.paste(person.name);
      const links = within(tileOf(person.name)).getAllByRole('link');
      expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
        `Email ${person.name}`,
        `${person.name} on LinkedIn`,
        `${person.name} on GitHub`,
        `ORCID iD of ${person.name} (unauthenticated)`,
      ]);
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        expect.stringMatching(/^mailto:/),
        person.linkedin,
        person.github,
        person.orcid,
      ]);
    },
  );

  const searchFor = async (text: string) => {
    render(<ContributorsPage />);
    await userEvent
      .setup()
      .type(screen.getByPlaceholderText('Search contributors...'), text);
    return tiles().map(
      (tile) => within(tile).getByRole('heading', { level: 3 }).textContent,
    );
  };

  it('finds leads by their "Lead" tag', async () => {
    // Not by a role that has the word
    const lead = find(
      (p) => isLead(p) && !p.roles?.some((role) => /lead/i.test(role)),
      false,
    );
    const other = find((p) => !tags(p).some((tag) => /lead/i.test(tag)));
    const names = await searchFor('lead');
    expect(names).toContain(lead.name);
    expect(names).not.toContain(other.name);
  });

  it('finds people by their affiliation', async () => {
    const members = contributors.filter((p) =>
      p.roles?.includes('ELIXIR Switzerland'),
    );
    expect(members.length).toBeGreaterThan(0);
    expect(await searchFor('switzerland')).toEqual(members.map((p) => p.name));
  });

  it('shows no website link', () => {
    render(<ContributorsPage />);
    tiles().forEach((tile) =>
      expect(within(tile).queryByRole('link', { name: /website/i })).toBeNull(),
    );
  });

  it('shows the same details in the list view', async () => {
    const user = userEvent.setup();
    render(<ContributorsPage />);
    await user.click(screen.getByRole('button', { name: 'List view' }));
    const person = find((p) => isLead(p) && roles(p).length > 0 && !!p.github);
    const item = within(tileOf(person.name));
    expect(
      item.getByRole('link', { name: `${person.name} on GitHub` }),
    ).toHaveAttribute('href', person.github);
    expect(item.getByTestId('affiliation').textContent).toBe(
      affiliation(person).label,
    );
    expect(tagTexts(item)).toEqual(shownTags(person));
  });

  it('aligns the tags of the list view, with "More..." for the rest', async () => {
    const user = userEvent.setup();
    render(<ContributorsPage />);
    await user.click(screen.getByRole('button', { name: 'List view' }));
    tiles().forEach((tile) => {
      // The same columns in every row, and no centring
      expect(tile).toHaveClass('xl:grid-cols-[15rem_minmax(0,1fr)_auto]');
      const list = tile.querySelector('[data-section="tags"]')!;
      expect(list.className).not.toMatch(/justify/);
      // On tablets, a line of their own: beside the buttons, they would need
      // more than two lines
      expect(list).toHaveClass('md:order-last', 'md:col-span-2');
    });
    const person = find((p) => shownTags(p).length < tags(p).length);
    const item = within(tileOf(person.name));
    await user.click(
      item.getByRole('button', { name: `More... roles of ${person.name}` }),
    );
    expect(tagTexts(item)).toEqual(tags(person));
  });

  it('puts the cards on the card system', () => {
    render(<ContributorsPage />);
    tiles().forEach((tile) => {
      expect(tile).toHaveAttribute('data-card-layout', 'person');
      expect(tile.parentElement).toHaveAttribute('data-card-grid', '3');
      expect(tile.id).toBe(
        `contributor-${encodeURIComponent(
          within(tile).getByRole('heading', { level: 3 }).textContent!,
        )}`,
      );
    });
  });
});
