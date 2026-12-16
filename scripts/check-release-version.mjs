#!/usr/bin/env node
// Checks the version of a release: the tag is a calendar version
// `vYYYY.M.MICRO` of the current month, MICRO is 0 or follows an existing
// tag, and `package.json` has the same version. Run it before tagging (see
// README, "Releases"); the Release workflow runs it again for the tag.
//
// Usage: node scripts/check-release-version.mjs <tag> [<date>]
//
// <date> (YYYY-MM-DD) is the day the release is tagged, by default today; the
// workflow passes the tag's own date, so that a re-run in the next month
// still passes. Reads `package.json` in the current directory and the tags of
// the Git remote `origin`. Exits with 1 and one line per problem otherwise.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TAG = /^v([1-9]\d{3})\.([1-9]|1[0-2])\.(0|[1-9]\d*)$/;
const DATE = /^(\d{4})-(\d{2})-\d{2}$/;

/** The date as YYYY-MM-DD, in the local time zone. */
export const localDate = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

/** Returns the problems of the version, none if it can be released. */
export const checkVersion = (tag, { date, packageVersion, tags }) => {
  const version = TAG.exec(tag);
  if (!version) {
    return [
      `Tag ${JSON.stringify(tag)} is not a calendar version vYYYY.M.MICRO without leading zeros, for example v2026.12.0`,
    ];
  }
  const day = DATE.exec(date);
  if (!day) {
    return [`${JSON.stringify(date)} is not a date (YYYY-MM-DD)`];
  }

  const problems = [];
  const [, year, month, micro] = version;
  const current = `v${day[1]}.${Number(day[2])}.`;
  if (`v${year}.${month}.` !== current) {
    problems.push(`Tag '${tag}' should start with ${current} (date: ${date})`);
  }
  const previous = `v${year}.${month}.${Number(micro) - 1}`;
  if (micro !== '0' && !tags.includes(previous)) {
    problems.push(
      `Tag '${tag}' skips a number: '${previous}' doesn't exist (the first release of a month ends with .0)`,
    );
  }
  if (packageVersion !== tag.slice(1)) {
    problems.push(
      `package.json has version '${packageVersion}', the tag '${tag}'`,
    );
  }
  return problems;
};

const main = ([tag = '', date = localDate(new Date())]) => {
  const refs = execFileSync(
    'git',
    ['ls-remote', '--tags', '--refs', 'origin'],
    { encoding: 'utf8' },
  );
  const problems = checkVersion(tag, {
    date,
    packageVersion: JSON.parse(readFileSync('package.json', 'utf8')).version,
    tags: refs
      .split('\n')
      .filter(Boolean)
      .map((line) => line.split('\t')[1].replace('refs/tags/', '')),
  });
  const prefix = process.env.GITHUB_ACTIONS ? '::error::' : 'Error: ';
  problems.forEach((problem) => console.error(prefix + problem));
  if (problems.length > 0) {
    process.exit(1);
  }
  console.log(`${tag} can be released`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2));
}
