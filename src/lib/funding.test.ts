import { describe, expect, it } from 'vitest';
import {
  checkGrants,
  EU_EMBLEM,
  type Grant,
  grantDetails,
  grantLogo,
  grants,
  grantTitle,
  GSOC,
  HORIZON_EUROPE,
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

  it.each([
    'javascript:alert(1)',
    'http://example.org/',
    'https://',
    'https:example.org',
    '/funding',
  ])('rejects the link %s, which is not a full https URL', (url) => {
    expect(() =>
      checkGrants([
        {
          ...grant('a', '2020-01-01', '2021-01-01'),
          links: [{ label: 'Page', url }],
        },
      ]),
    ).toThrow('The grant "a" has a link that is not https: "Page"');
  });

  it.each([
    undefined,
    { text: 'Funded by the European Union.' },
    { euEmblem: true, text: ' ' },
  ])('rejects a Horizon Europe grant with acknowledgement %j', (ack) => {
    expect(() =>
      checkGrants([
        {
          ...grant('a', '2020-01-01', '2021-01-01', HORIZON_EUROPE),
          acknowledgement: ack,
        },
      ]),
    ).toThrow('The Horizon Europe grant "a" needs the EU emblem and a text');
  });
});

describe('grantTitle', () => {
  it('is the short title, else the name of the programme', () => {
    const gsoc = grant('Long project title', '2020-01-01', '2021-01-01', GSOC);
    expect(grantTitle(gsoc)).toBe('Google Summer of Code');
    expect(grantTitle({ ...gsoc, title: 'Short' })).toBe('Short');
  });
});

describe('grantLogo', () => {
  it("is the grant's own logo, else the programme's", () => {
    const gsoc = grant('A', '2020-01-01', '2021-01-01', GSOC);
    expect(grantLogo(gsoc)).toEqual({
      src: '/funding/gsoc.png',
      alt: 'Google Summer of Code logo',
    });
    const logo = { src: '/funding/own.png', alt: 'Own logo' };
    expect(grantLogo({ ...gsoc, logo })).toEqual(logo);
  });

  it('is never the EU emblem, which has its own rules', () => {
    grants.forEach((g) => expect(grantLogo(g).src).not.toBe(EU_EMBLEM.src));
  });
});

describe('grantDetails', () => {
  it('have the same labels with and without a grant number', () => {
    const a = grant('A', '2020-01-01', '2021-01-01');
    const labels = ['Project', 'Grant type', 'Grant number'];
    expect(grantDetails(a).map((d) => d.label)).toEqual(labels);
    expect(grantDetails({ ...a, grantNumber: '42' })).toEqual([
      { label: 'Project', value: 'A' },
      { label: 'Grant type', value: 'ELIXIR' },
      { label: 'Grant number', value: '42' },
    ]);
  });
});

// The official file is 4125 x 919 px, its flag 787 px high
describe('EU_EMBLEM', () => {
  it('keeps its proportions and the sizes the EU asks for', () => {
    const { width, height } = EU_EMBLEM;
    expect(width / height).toBeCloseTo(4125 / 919, 1);
    const flag = (787 / 919) * height;
    // At least 1 cm, and as high as the largest other logo: one of 4:3 in the
    // 50 px that a 64 px tile leaves
    expect(flag).toBeGreaterThan(37.8);
    expect(flag).toBeGreaterThan(50 * (3 / 4));
    // With its white border (p-1) inside a card on a 320 px phone: 24 px
    // page margin, 1 px border and 24 px padding on each side
    expect(width + 2 * 4).toBeLessThanOrEqual(320 - 2 * (24 + 1 + 24));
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
