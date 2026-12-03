import { AUTHORED } from './machine-authored.ts';
import type { Authored } from './machine-puzzle-builder.ts';

export const POWER_START = -1000000000000;
export const POWER_COUNT = 100;
export const isPowerLevel = (id: number) =>
  Number.isSafeInteger(id) && id <= POWER_START && id >= -Number.MAX_SAFE_INTEGER + 1;
const groups = [[8, 9, 10, 11], [12, 13], [14], [15, 16]] as const;

export function powerRemix(index: number): Authored {
  const n = POWER_START - index + 1;
  const tier = Math.min(3, Math.floor((n - 1) / 25));
  const group = n > 100 ? groups.flat() : groups[tier];
  const seed = Math.imul(n ^ Math.floor(n / 4294967296), 0x9e3779b1) >>> 0;
  const template = AUTHORED[group[seed % group.length]];
  const dx = (seed % 141) - 70;
  const dy = ((seed >>> 10) % 61) - 30;
  const move = <T extends { x: number; y: number }>(item: T): T => ({ ...item, x: item.x + dx, y: item.y + dy });
  return {
    level: {
      ...template.level,
      title: 'Power lab ' + n + ' / ' + template.level.title,
      difficulty: n > 100 ? 'Master workshop' : ['Mechanics', 'Automation', 'Timing', 'Logic'][tier],
      parts: template.level.parts.map(move),
      goals: template.level.goals.map(move),
    },
    solution: template.solution.map(move),
    solutionWires: template.solutionWires,
  };
}
