'use client';

import { useEffect } from 'react';
import { redirectFromHash } from '@/lib/hash-redirect';

/**
 * Redirects from an anchor of this page that moved elsewhere (see
 * `redirectFromHash`), on load and when the hash changes on the page.
 * Renders nothing.
 */
export function HashRedirect({ hash, to }: { hash: string; to: string }) {
  useEffect(() => {
    const check = () => redirectFromHash(window.location, hash, to);
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [hash, to]);
  return null;
}
