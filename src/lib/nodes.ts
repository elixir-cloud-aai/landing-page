import type { ElixirNode, ServiceNode } from '@/components/catalog/types';

// The code of the flag shown for a Node, as named in public/flags/ (e.g.
// "fr" for public/flags/fr.svg): `flag` where the Node's code isn't a
// country code, else the code itself.
export const flagCode = (
  node: Pick<ElixirNode | ServiceNode, 'code' | 'flag'>,
) => (node.flag ?? node.code).toLowerCase();

/**
 * The Node that operates a core service: its only Node, as listed in
 * nodes.json. Null where it names none (or several) or an unknown one.
 */
export function operatorOf(
  service: { nodes: Pick<ServiceNode, 'code'>[] },
  nodes: ElixirNode[],
): ElixirNode | null {
  if (service.nodes.length !== 1) {
    return null;
  }
  return nodes.find((node) => node.code === service.nodes[0].code) ?? null;
}
