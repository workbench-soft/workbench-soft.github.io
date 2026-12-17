import { PARTS, WORLD, type Blueprint, type Body } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { planarSleeping } from './machine-physics.ts';
import { spatialSleeping } from './spatial/spatial-world.ts';
import { spaceOf } from './machine-space.ts';

export const RUN_SETTLED = 'run-settled';
export const RUN_FALLEN = 'run-fallen';

// Only simple, unpowered mechanisms can be proven finished by sleep or escape.
// A circuit, motor, linked device or timed objective may legitimately wait.
const passive = new Set([
  'ball',
  'crate',
  'domino',
  'beam',
  'ramp',
  'bumper',
  'marble',
  'steel',
  'rubber',
  'bowling',
  'cork',
  'weight',
  'brick',
  'block',
  'dominoTall',
  'dominoHeavy',
  'rail',
  'timber',
  'grip',
  'ice',
  'shortBeam',
  'longBeam',
  'wall',
  'peg',
  'post',
  'trampoline',
  'cushion',
]);

export function passiveRunEnd(live: Body[], design: Blueprint, level: Level | undefined, tick: number) {
  if (
    tick < 120 ||
    design.links.length ||
    !live.length ||
    level?.terrain?.length ||
    level?.tunnels?.length ||
    level?.zones?.length ||
    level?.goals.some((goal) => !['deliver', 'topple'].includes(goal.kind)) ||
    design.parts.some((part) => !passive.has(part.kind))
  )
    return;
  const moving = live.filter((part) => !PARTS[part.kind].fixed);
  if (!moving.length) return;
  const lowest = Math.max(...design.parts.map((part) => part.y), ...(level?.goals.map((goal) => goal.y) ?? []));
  const escape = lowest + 1024;
  if (
    (level?.gravity ?? 1) > 0 &&
    escape < WORLD &&
    moving.every((part) => part.y > escape && (part.vy > 0 || part.y >= WORLD - 1))
  )
    return RUN_FALLEN;
  if (spaceOf(design) === 'spatial' ? spatialSleeping(live) : planarSleeping(live)) return RUN_SETTLED;
}
