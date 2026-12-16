import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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

describe('command line', () => {
  const script = resolve('scripts/check-release-version.mjs');
  let repo: string;

  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo });
  const run = (...args: string[]) =>
    spawnSync('node', [script, ...args], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, GITHUB_ACTIONS: 'true' },
    });

  // A repository that is its own `origin`, with the tag v2026.12.0
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'release-'));
    git('init', '--quiet');
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.org');
    git('config', 'commit.gpgSign', 'false');
    git('commit', '--quiet', '--allow-empty', '--message', 'Test');
    git('update-ref', 'refs/tags/v2026.12.0', 'HEAD');
    git('remote', 'add', 'origin', repo);
    writeFileSync(join(repo, 'package.json'), '{"version": "2026.12.1"}');
  });

  afterEach(() => rmSync(repo, { recursive: true }));

  it('reads package.json and the tags of origin', () => {
    const { status, stdout } = run('v2026.12.1', '2026-12-16');
    expect(stdout).toContain('v2026.12.1 can be released');
    expect(status).toBe(0);
  });

  it('reports every problem and fails', () => {
    const { status, stderr } = run('v2026.12.3', '2027-01-01');
    expect(stderr.match(/^::error::/gm)).toHaveLength(3);
    expect(status).toBe(1);
  });

  it('fails if the tags cannot be read', () => {
    git('remote', 'remove', 'origin');
    expect(run('v2026.12.1', '2026-12-16').status).not.toBe(0);
  });
});
