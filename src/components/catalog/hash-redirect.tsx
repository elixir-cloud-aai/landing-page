'use client';

import { useEffect } from 'react';
import { redirectFromHash } from '@/lib/hash-redirect';

// Redirects from an anchor of this page that moved elsewhere (see
// `redirectFromHash`). Renders nothing.
export function HashRedirect({ hash, to }: { hash: string; to: string }) {
  useEffect(() => {
    redirectFromHash(window.location, hash, to);
  }, [hash, to]);
  return null;
}
