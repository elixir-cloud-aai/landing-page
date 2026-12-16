import { describe, expect, it } from 'vitest';
import {
  checkVersion,
  localDate,
} from '../../scripts/check-release-version.mjs';

const check = (tag: string, options = {}) =>
  checkVersion(tag, {
    date: '2026-12-16',
    packageVersion: tag.replace(/^v/, ''),
    tags: [],
    ...options,
  });

describe('checkVersion', () => {
  it('accepts the first release of a month', () =>
    expect(check('v2026.12.0')).toEqual([]));

  it('accepts the next release of a month', () =>
    expect(check('v2026.12.2', { tags: ['v2026.12.0', 'v2026.12.1'] })).toEqual(
      [],
    ));

  it('accepts a re-run for an older release', () =>
    expect(check('v2026.12.0', { tags: ['v2026.12.0', 'v2026.12.1'] })).toEqual(
      [],
    ));

  it('starts at 0 again in a new month', () => {
    const options = { date: '2027-01-02', tags: ['v2026.12.0'] };
    expect(check('v2027.1.0', options)).toEqual([]);
    expect(check('v2027.1.1', options)).toEqual([
      expect.stringContaining("'v2027.1.0' doesn't exist"),
    ]);
  });

  it.each([
    '2026.12.0',
    'v2026.12',
    'v2026.012.0',
    'v2026.12.00',
    'v2026.13.0',
    'v2026.0.0',
    'v26.12.0',
    'v2026.12.0-rc1',
    'v2026.12.0\n',
    'v2026.12.0$(id)',
    '',
  ])('refuses the malformed tag %j', (tag) =>
    expect(check(tag)).toEqual([
      expect.stringContaining('is not a calendar version'),
    ]),
  );

  it.each(['v2025.12.0', 'v2026.11.0', 'v2027.12.0'])(
    'refuses %s in December 2026',
    (tag) =>
      expect(check(tag)).toEqual([
        expect.stringContaining('should start with v2026.12.'),
      ]),
  );

  it('refuses to skip a number', () =>
    expect(check('v2026.12.2', { tags: ['v2026.12.0'] })).toEqual([
      expect.stringContaining("'v2026.12.1' doesn't exist"),
    ]));

  it('refuses another version in package.json', () =>
    expect(check('v2026.12.0', { packageVersion: '0.1.0' })).toEqual([
      expect.stringContaining("package.json has version '0.1.0'"),
    ]));

  it('refuses an invalid date', () =>
    expect(check('v2026.12.0', { date: '' })).toEqual([
      expect.stringContaining('is not a date'),
    ]));
});

describe('localDate', () => {
  it('pads month and day', () =>
    expect(localDate(new Date(2027, 0, 2))).toBe('2027-01-02'));
});
