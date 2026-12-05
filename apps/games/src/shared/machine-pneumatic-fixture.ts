import type { Blueprint, Part } from './machine.ts';
import { makeConnection } from './machine-wires.ts';

export const part = (id: string, kind: Part['kind'], x: number, y = 200): Part => ({ id, kind, x, y, a: 0 });
export function circuit(on = true): Blueprint {
  const design: Blueprint = {
    parts: [
      part('source', 'airCompressor', 0),
      part('valve', 'airValve', 100),
      part('piston', 'pneumaticPiston', 200),
      { ...part('switch', 'manualSwitch', 0, 50), switchOn: on },
    ],
    links: [],
  };
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [3, 1],
  ])
    design.links.push(makeConnection(design.parts[a], design.parts[b], design.links, -1, 'link-' + a, design.parts)!);
  return design;
}
