import type { ElixirNode, ServiceNode } from '@/components/catalog/types';

// The code of the flag shown for a Node, as named in public/flags/ (e.g.
// "fr" for public/flags/fr.svg): `flag` where the Node's code isn't a
// country code, else the code itself.
export const flagCode = (
  node: Pick<ElixirNode | ServiceNode, 'code' | 'flag'>,
) => (node.flag ?? node.code).toLowerCase();
