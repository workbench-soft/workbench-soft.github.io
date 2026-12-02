import { LIMIT, type Blueprint, type Part } from './machine.ts';
import { LEVELS } from './machine-classics.ts';
import { campaignLevel, FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { authoredAt } from './machine-authored.ts';
import type { Kind } from './machine.ts';
import type { Level } from './machine-level-types.ts';

export { LEVELS, FIRST_CAMPAIGN, MAX_LEVEL };
export { SOURCE, RECEIVER } from './machine-classics.ts';

let cachedIndex = -1;
let cached: Level | undefined;
export function getLevel(index: number): Level | undefined {
  if (index < -1) return authoredAt(index)?.level;
  if (index < FIRST_CAMPAIGN) return LEVELS[index];
  if (!isLevel(index)) return undefined;
  if (cachedIndex !== index) {
    cached = campaignLevel(index).level;
    cachedIndex = index;
  }
  return cached;
}

export function isLevel(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && (value >= -1 ? value <= MAX_LEVEL : !!authoredAt(value))
  );
}

export function levelBlueprint(index: number): Blueprint {
  const level = getLevel(index);
  if (!level) throw new Error('Invalid level');
  return { parts: level.parts.map((part) => ({ ...part })), links: [] };
}

export function locked(id: string): boolean {
  return id.startsWith('challenge-');
}

export function partBudget(index: number): number {
  return getLevel(index)?.budget ?? LIMIT;
}

export function usedParts(parts: Part[]): number {
  return parts.filter((part) => !locked(part.id)).length;
}

export function reached(
  index: number,
  parts: Part[],
  contacted: (id: string, kind: Kind) => boolean = () => false,
): boolean {
  const level = getLevel(index);
  return (
    !!level &&
    level.goals.every((goal) => {
      const p = parts.find((part) => part.id === goal.id);
      if (!p || (goal.via && !contacted(goal.id, goal.via))) return false;
      if (goal.motion === 'up' && (!('vy' in p) || Number(p.vy) >= -20)) return false;
      if (goal.kind === 'topple') return Math.abs(Math.sin(p.a)) > 0.8;
      return Math.abs(p.x - goal.x) <= 45 && Math.abs(p.y - goal.y) <= 28;
    })
  );
}
