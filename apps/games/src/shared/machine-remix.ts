import { AUTHORED } from './machine-authored.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import type { Inventory } from './machine-level-types.ts';

// Preserve every published campaign index; the remix uses its own stable seed range.
export const REMIX_START = 1000000000000;
export const REMIX_COUNT = 100;
const templates = [0, 1, 2, 4, 5, 6] as const;

function random(seed: number) {
  let state = Math.imul(seed ^ Math.floor(seed / 4294967296), 0x9e3779b1) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shifted(template: Authored, dx: number, dy: number, suffix: string): Authored {
  const move = <T extends { id: string; x: number; y: number }>(p: T): T => ({
    ...p,
    id: p.id + suffix,
    x: p.x + dx,
    y: p.y + dy,
  });
  return {
    level: {
      ...template.level,
      parts: template.level.parts.map(move),
      goals: template.level.goals.map(move),
    },
    solution: template.solution.map(move),
  };
}

export function remixLevel(index: number): Authored {
  const n = index - REMIX_START + 1;
  const rng = random(n);
  const tier = Math.min(4, Math.floor((n - 1) / 20));
  const available = templates.slice(0, Math.min(templates.length, 3 + tier));
  const first = available[Math.floor(rng() * available.length)];
  const second = available.filter((i) => i !== first);
  const combined = tier >= 3;
  const dy = Math.round(rng() * 80 - 35);
  const left = shifted(AUTHORED[first], combined ? -215 : Math.round(rng() * 160 - 80), dy, '-a');
  const right = combined ? shifted(AUTHORED[second[Math.floor(rng() * second.length)]], 220, -dy, '-b') : undefined;
  const levels = right ? [left, right] : [left];
  const inventory: Inventory = {};
  for (const { level } of levels) {
    for (const [kind, count] of Object.entries(level.inventory ?? {})) {
      const k = kind as keyof Inventory;
      inventory[k] = (inventory[k] ?? 0) + count;
    }
  }
  return {
    level: {
      title: 'Remix ' + n + ' / ' + levels.map(({ level }) => level.title).join(' + '),
      description:
        levels.map(({ level }) => level.description).join(' ') + (combined ? ' Finish both jobs in one run.' : ''),
      hint: levels.map(({ level }) => level.hint).join(' '),
      difficulty: ['Discovery', 'Workshop', 'Inventor', 'Engineer', 'Master'][tier],
      budget: levels.reduce((sum, { level }) => sum + level.budget, 0),
      inventory,
      parts: levels.flatMap(({ level }) => level.parts),
      goals: levels.flatMap(({ level }) => level.goals),
      completion: combined ? 'accumulate' : undefined,
    },
    solution: levels.flatMap(({ solution }) => solution),
  };
}
