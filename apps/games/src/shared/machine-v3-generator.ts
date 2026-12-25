import type { Inventory, Level } from './machine-level-types.ts';
import { START_X, v3Board, type V3Spot } from './machine-v3-board.ts';
import { v3Shape } from './machine-v3-shape.ts';
import { V3_PLACE, V3_TEXT, V3_TITLE } from './machine-v3-text.ts';

const WIDTH = 960;
const flip = <T extends { x: number; a?: number }>(item: T): T => ({
  ...item,
  x: WIDTH - item.x,
  ...(item.a ? { a: -item.a } : {}),
});
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_match, key: string) => String(values[key]));

/** Where the ramp stands, for the hint in any language. */
export function v3RampPlace(spots: readonly V3Spot[]) {
  const { x, y, a } = spots[0]!;
  return { x, y, angle: Math.round((a * 180) / Math.PI) };
}

/** Builds the wall board of a V3 mission ID. The same ID always gives the same board. */
export function generateV3(id: number): { level: Level; spots: V3Spot[] } {
  const shape = v3Shape(id);
  const { variant, seed, payload, drop, floor } = shape;
  const board = v3Board(shape);
  const place = shape.mirrored ? flip : <T>(item: T) => item;
  const spots = board.spots.map(place);
  const inventory: Inventory = {};
  for (const part of spots) inventory[part.kind] = 1;
  const text = V3_TEXT[variant];
  const level: Level = {
    title: fill(V3_TITLE, { n: seed, title: text.title }),
    description: text.description,
    hint: text.hint + ' ' + fill(V3_PLACE, v3RampPlace(spots)),
    difficulty: variant === 'pair' ? 'Advanced design' : 'Intermediate design',
    parts: [place({ id: 'challenge-ball', kind: payload, x: START_X, y: drop, a: 0 })],
    goals: [place({ id: 'challenge-ball', kind: 'hole' as const, x: board.sinkX, y: floor })],
    budget: spots.length,
    inventory,
    terrainVersion: 1,
    mustUseAll: true,
    terrain: board.terrain.map(place),
    sockets: board.sockets.map(place),
    zones: board.zones.map(place),
  };
  return { level, spots };
}
