import { PARTS, type Blueprint, type Kind } from '../src/shared/machine.ts';
import { replayFixture } from '../src/shared/machine-replay-fixture.ts';

export function replayProfileDesign(count: number): Blueprint {
  const kinds = Object.keys(PARTS) as Kind[];
  return {
    parts: Array.from({ length: count }, (_, i) => ({
      id: 'part-' + i,
      kind: kinds[i % kinds.length],
      x: 120 + (i % 20) * 240,
      y: 120 + Math.floor(i / 20) * 200,
      a: (i % 6) * 0.04,
    })),
    links: [],
  };
}
export const replayProfileDocument = (count: number, ticks = 120) =>
  replayFixture(ticks, [], replayProfileDesign(count));
