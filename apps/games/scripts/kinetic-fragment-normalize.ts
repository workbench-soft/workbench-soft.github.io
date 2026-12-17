import type { Blueprint } from '../src/shared/machine.ts';

// Relative positions and lengths are real-valued geometry; discard only floating-point roundoff.
const geometric = (value: number) => Math.round(value * 1e9) / 1e9;

export function normalizedChain(design: Blueprint) {
  const first = design.parts[0];
  const ids = new Map(design.parts.map((part, index) => [part.id, index]));
  return {
    parts: design.parts.map((part, id) => ({
      ...part,
      id,
      x: geometric(part.x - first.x),
      y: geometric(part.y - first.y),
    })),
    links: design.links.map((link, id) => ({
      ...link,
      id,
      from: ids.get(link.from),
      to: ids.get(link.to),
      length: geometric(link.length),
    })),
  };
}
