import { describe, expect, it, vi } from 'vitest';
import { redirectFromHash } from './hash-redirect';

const at = (hash: string) => ({ hash, replace: vi.fn() });

describe('redirectFromHash', () => {
  it('replaces the location when the hash matches', () => {
    const location = at('#aaai');
    expect(redirectFromHash(location, '#aaai', '/trust#aaai')).toBe(true);
    expect(location.replace).toHaveBeenCalledWith('/trust#aaai');
  });

  it('leaves the location alone for another or no hash', () => {
    ['', '#nodes', '#aaai-heading'].forEach((hash) => {
      const location = at(hash);
      expect(redirectFromHash(location, '#aaai', '/trust#aaai')).toBe(false);
      expect(location.replace).not.toHaveBeenCalled();
    });
  });
});
