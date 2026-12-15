import { describe, expect, it } from 'vitest';
import {
  checkGrants,
  type Grant,
  grantSubtitle,
  grantTags,
  grantTitle,
  grantType,
  type Programme,
  recipientLabel,
  recipients,
  sortGrants,
} from './funding';

const grant = (
  project: string,
  startDate: string,
  endDate: string,
  category: Programme = 'ELIXIR',
  funder: string = category,
): Grant => ({
  id: project,
  funder,
  project,
  recipients: [],
  startDate,
  endDate,
  formattedDuration: '',
  category,
});

describe('sortGrants', () => {
  it('orders by end date (newest first)', () => {
    const grants = [
      grant('a', '2020-01-01', '2021-01-01'),
      grant('b', '2020-01-01', '2023-01-01'),
      grant('c', '2020-01-01', '2022-01-01'),
    ];
    expect(sortGrants(grants).map((g) => g.project)).toEqual(['b', 'c', 'a']);
  });

  it('then by start date (oldest first)', () => {
    const grants = [
      grant('a', '2022-01-01', '2023-01-01'),
      grant('b', '2020-01-01', '2023-01-01'),
      grant('c', '2021-01-01', '2023-01-01'),
    ];
    expect(sortGrants(grants).map((g) => g.project)).toEqual(['b', 'c', 'a']);
  });

  it('then by name (ascending, alphanumerical)', () => {
    const grants = [
      grant('Task 10', '2020-01-01', '2023-01-01'),
      grant('task 9', '2020-01-01', '2023-01-01'),
      grant('Apps', '2020-01-01', '2023-01-01'),
    ];
    expect(sortGrants(grants).map((g) => g.project)).toEqual([
      'Apps',
      'task 9',
      'Task 10',
    ]);
  });

  it('leaves its input unchanged', () => {
    const grants = [
      grant('a', '2020-01-01', '2021-01-01'),
      grant('b', '2020-01-01', '2023-01-01'),
    ];
    sortGrants(grants);
    expect(grants.map((g) => g.project)).toEqual(['a', 'b']);
  });
});

describe('grantType', () => {
  it('is the detailed type when it differs from the programme', () => {
    expect(
      grantType(
        grant(
          'a',
          '2020-01-01',
          '2021-01-01',
          'ELIXIR',
          'ELIXIR Strategic Implementation Study',
        ),
      ),
    ).toBe('ELIXIR Strategic Implementation Study');
  });

  it('is null when the type is the programme itself', () => {
    expect(
      grantType(
        grant('a', '2020-01-01', '2021-01-01', 'Google Summer of Code'),
      ),
    ).toBeNull();
  });
});

describe('checkGrants', () => {
  it('accepts grants of known programmes', () => {
    const grants = [grant('a', '2020-01-01', '2021-01-01')];
    expect(checkGrants(grants)).toBe(grants);
  });

  it('rejects a grant of an unknown programme', () => {
    expect(() =>
      checkGrants([
        { ...grant('a', '2020-01-01', '2021-01-01'), category: 'Other' },
      ]),
    ).toThrow('The grant "a" has the unknown programme "Other"');
  });

  it('accepts official links over https', () => {
    const grants = [
      {
        ...grant('a', '2020-01-01', '2021-01-01'),
        links: [{ label: 'CORDIS', url: 'https://cordis.europa.eu/' }],
      },
    ];
    expect(checkGrants(grants)).toBe(grants);
  });

  it('rejects a link that is not https', () => {
    expect(() =>
      checkGrants([
        {
          ...grant('a', '2020-01-01', '2021-01-01'),
          links: [{ label: 'Page', url: 'javascript:alert(1)' }],
        },
      ]),
    ).toThrow('The grant "a" has a link that is not https: "Page"');
  });
});

describe('grantTitle and grantSubtitle', () => {
  const steers = grant(
    'ELIXIR-STEERS',
    '2024-02-01',
    '2027-01-31',
    'Horizon Europe',
    'Horizon Europe Research Infrastructures (grant 101131096)',
  );

  it('title with the project, subtitled with the grant type', () => {
    expect(grantTitle(steers)).toBe('ELIXIR-STEERS');
    expect(grantSubtitle(steers)).toBe(
      'Horizon Europe Research Infrastructures (grant 101131096)',
    );
  });

  it('fall back to the programme where the type is the programme', () => {
    const gsoc = grant(
      'A',
      '2020-01-01',
      '2020-09-01',
      'Google Summer of Code',
    );
    expect(grantSubtitle(gsoc)).toBe('Google Summer of Code');
  });

  it('use a short title, subtitled with the official one', () => {
    const short = {
      ...steers,
      project: 'A long official title',
      title: 'Short',
    };
    expect(grantTitle(short)).toBe('Short');
    expect(grantSubtitle(short)).toBe('A long official title');
  });
});

describe('grantTags', () => {
  it('are the programme and the start year', () => {
    expect(
      grantTags(
        grant('A', '2021-05-17', '2021-08-31', 'Google Summer of Code'),
      ),
    ).toEqual(['Google Summer of Code', '2021']);
  });
});

describe('recipients', () => {
  it('give people their contributor photo, matched by name', () => {
    const owners = recipients(
      { ...grant('A', '2020-01-01', '2021-01-01'), recipients: ['Ada', 'Org'] },
      [{ name: 'Ada', image: '/contributors/ada.jpg', email: 'a@b.org' }],
    );
    // No email: the card links nobody's address
    expect(owners).toEqual([
      { name: 'Ada', image: '/contributors/ada.jpg', email: null },
      { name: 'Org', image: null, email: null },
    ]);
  });

  it('are labelled in the singular or plural', () => {
    expect(recipientLabel(1)).toBe('Recipient');
    expect(recipientLabel(2)).toBe('Recipients');
  });
});
