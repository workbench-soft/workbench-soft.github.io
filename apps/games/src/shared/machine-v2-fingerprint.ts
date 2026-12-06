import type { V2Build } from './machine-v2-build.ts';

function digest(text: string, start: number) {
  let hash = start;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0');
}

export function v2Fingerprint(pattern: string, build: V2Build): string {
  const { inventory, budget, wires, transmissions, goals } = build.puzzle.level;
  const semanticGoals = goals.map(({ x: _x, y: _y, ...goal }) => goal);
  const value = JSON.stringify({
    pattern,
    nodes: build.nodes,
    edges: build.edges,
    inventory,
    budget,
    wires,
    transmissions,
    goals: semanticGoals,
  });
  return 'v2-' + digest(value, 0x811c9dc5) + digest(value, 0x85ebca6b);
}
