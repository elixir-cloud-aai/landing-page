/**
 * Sends the browser on when the URL ends in `hash`, e.g. an anchor that
 * moved to another page. Servers never see the hash, so this can only run
 * in the browser.
 *
 * @returns whether it redirected
 */
export function redirectFromHash(
  location: Pick<Location, 'hash' | 'replace'>,
  hash: string,
  to: string,
): boolean {
  if (location.hash !== hash) {
    return false;
  }
  location.replace(to);
  return true;
}
