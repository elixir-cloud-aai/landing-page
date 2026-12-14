import { describe, expect, it } from 'vitest';
import { flagCode } from './nodes';

describe('flagCode', () => {
  it('uses the code of an ELIXIR Node', () => {
    expect(flagCode({ code: 'CZ' })).toBe('cz');
  });

  it('prefers the flag of a Node whose code is no country code', () => {
    expect(flagCode({ code: 'JAN-DIGITRUST', flag: 'FR' })).toBe('fr');
  });
});
