import { PARTS, type Kind, type Part } from './machine.ts';
import type { Inventory, Level } from './machine-level-types.ts';

export const FIRST_CAMPAIGN = 3;
export const MAX_LEVEL = Number.MAX_SAFE_INTEGER - 1;
export const CAMPAIGN_COUNT = 100;

const difficulties = ['Foundation', 'Apprentice', 'Engineer', 'Inventor', 'Master'] as const;
const surfaces: Kind[] = ['ramp', 'rail', 'timber', 'grip', 'beam'];
const payloads: Kind[] = ['ball', 'steel', 'cork', 'marble'];

function random(seed: number) {
  let state = (seed ^ Math.floor(seed / 4294967296)) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function campaignLevel(index: number): { level: Level; solution: Part[] } {
  const number = index - FIRST_CAMPAIGN + 1;
  const rng = random(number);
  const tier = Math.min(4, Math.floor((number - 1) / 20));
  const count = tier + 1;
  const direction = number === 1 || rng() > 0.5 ? 1 : -1;
  const angle = 0.46 + rng() * 0.11;
  const c = Math.cos(angle);
  const sin = Math.sin(angle);
  const startX = direction === 1 ? 105 + rng() * 30 : 855 - rng() * 30;
  const startY = 150 + rng() * 25;
  const kind = tier < 2 ? 'ball' : payloads[Math.floor(rng() * payloads.length)];
  const radius = PARTS[kind].w / 2;
  const point = (along: number, above = 0) => ({
    x: startX + direction * (along * c + above * sin),
    y: startY + along * sin - above * c,
  });
  const ball: Part = { id: 'challenge-ball', kind, ...point(32, radius + 8 + 38), a: 0 };
  const inventory: Inventory = {};
  const solution: Part[] = Array.from({ length: count }, (_, i) => {
    const surface = tier === 0 ? 'ramp' : surfaces[Math.floor(rng() * surfaces.length)];
    inventory[surface] = (inventory[surface] ?? 0) + 1;
    return { id: 'solution-' + i, kind: surface, ...point(i * 142 + 75), a: direction * angle };
  });
  const goal = point((count - 1) * 142 + 110, radius + 8);
  return {
    level: {
      title: difficulties[tier] + ' / ' + number,
      description:
        'Deliver the ' +
        PARTS[kind].name.toLowerCase() +
        ' from A to B using the supplied track pieces. Rotate and join the slopes.',
      difficulty: difficulties[tier],
      budget: count,
      inventory,
      parts: [ball],
      goals: [{ kind: 'deliver', id: ball.id, ...goal }],
    },
    solution,
  };
}
