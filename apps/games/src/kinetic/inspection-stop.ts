import type { InspectionNode } from './inspection-chain.ts';

export { stopCopy } from './inspection-stop-copy.ts';

// The signal stops at the farthest LOW part whose own inputs in the chain are not LOW.
export function markStop(nodes: InspectionNode[]): InspectionNode[] {
  if (!nodes.length || nodes[0].on) return nodes;
  const lowInputs = new Set(nodes.filter((node) => !node.on && node.feedsId).map((node) => node.feedsId));
  let stop: InspectionNode | undefined;
  for (const node of nodes) if (!node.on && !lowInputs.has(node.id) && (!stop || node.depth > stop.depth)) stop = node;
  return nodes.map((node) => (node === stop ? { ...node, stop: true } : node));
}

