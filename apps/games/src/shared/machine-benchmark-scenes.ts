import type { Blueprint, Kind } from './machine.ts';

type Fixture = readonly [Kind, number, number];

const gravity: readonly Fixture[] = [
  ['ball', 75, 30],
  ['beam', 75, 160],
];
const mixed: readonly Fixture[] = [
  ['steel', 90, 25],
  ['crate', 180, 25],
  ['beam', 135, 140],
  ['fan', 20, 80],
  ['magnet', 250, 80],
  ['sensor', 90, 95],
  ['timer', 310, 80],
  ['switchedBelt', 135, 250],
  ['gearDrive', 330, 200],
  ['gearSmall', 386, 200],
];

// Versioned deterministic layout: independent tiles with room for interactions.
export function benchmarkScene(count: number, complex = false): Blueprint {
  const design: Blueprint = { parts: [], links: [] };
  const fixture = complex ? mixed : gravity;
  for (let i = 0; i < count; i++) {
    const tile = Math.floor(i / fixture.length);
    const [kind, x, y] = fixture[i % fixture.length]!;
    design.parts.push({
      id: 'bench-' + i,
      kind,
      x: x + (tile % 8) * 500,
      y: y + Math.floor(tile / 8) * 450,
      a: 0,
    });
  }
  if (complex) {
    for (let i = 0; i + mixed.length <= count; i += mixed.length) {
      design.links.push(
        { id: 'spring-' + i, from: 'bench-' + i, to: 'bench-' + (i + 1), length: 90 },
        { id: 'wire-a-' + i, from: 'bench-' + (i + 5), to: 'bench-' + (i + 6), length: 220, type: 'wire' },
        { id: 'wire-b-' + i, from: 'bench-' + (i + 6), to: 'bench-' + (i + 7), length: 244, type: 'wire' },
        { id: 'gear-' + i, from: 'bench-' + (i + 8), to: 'bench-' + (i + 9), length: 56, type: 'gear' },
      );
    }
  }
  return design;
}
