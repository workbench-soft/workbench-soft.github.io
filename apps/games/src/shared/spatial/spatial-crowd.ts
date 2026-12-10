import type { Blueprint, Kind, Part } from '../machine.ts';

const KINDS: Kind[] = ['ball', 'crate', 'domino', 'marble', 'block'];

/** A room with `movers` loose parts in a grid above a wide floor; spatial rooms spread them in depth. */
export function crowd(movers: number, space?: 'spatial'): Blueprint {
  const parts: Part[] = Array.from({ length: 8 }, (_, i) => ({
    id: `f${i}`,
    kind: 'beam',
    x: 120 + i * 120,
    y: 900,
    a: 0,
  }));
  for (let i = 0; i < movers; i++) {
    const [x, y] = [150 + (i % 10) * 70, 200 + Math.floor(i / 10) * 70];
    parts.push({ id: `m${i}`, kind: KINDS[i % KINDS.length]!, x, y, a: 0, ...(space && { z: (i % 3) * 4 - 4 }) });
  }
  return space ? { space, parts, links: [] } : { parts, links: [] };
}
