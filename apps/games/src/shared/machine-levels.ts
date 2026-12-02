import type { Blueprint, Part } from './machine.ts';

type Goal = { kind: 'deliver' | 'topple'; id: string; x: number; y: number };
type Level = { title: string; description: string; budget: number; parts: Part[]; goals: Goal[] };

const ball = (id: string, x: number, y: number): Part => ({ id, kind: 'ball', x, y, a: 0 });
const receiver = (id: string, x: number, y: number): Part => ({ id, kind: 'beam', x, y: y + 30, a: 0 });
export const SOURCE = 'challenge-ball';
export const RECEIVER = 'challenge-receiver';
const SECOND = 'challenge-ball-b';
const TARGET = 'challenge-domino';

export const LEVELS: Level[] = [
  {
    title: 'The first spark',
    description: 'Guide the brass ball into the green receiver. Build a sloping route.',
    budget: 8,
    parts: [ball(SOURCE, 230, 115), receiver(RECEIVER, 650, 400)],
    goals: [{ kind: 'deliver', id: SOURCE, x: 650, y: 400 }],
  },
  {
    title: 'Domino effect',
    description: 'Build a chain reaction to topple the marked domino. The starting pieces are locked.',
    budget: 12,
    parts: [
      ball(SOURCE, 150, 125),
      { id: TARGET, kind: 'domino', x: 700, y: 360, a: 0 },
      { id: RECEIVER, kind: 'beam', x: 700, y: 400, a: 0 },
    ],
    goals: [{ kind: 'topple', id: TARGET, x: 700, y: 360 }],
  },
  {
    title: 'Double delivery',
    description: 'Build two paths to deliver both balls into their own green receivers at the same time.',
    budget: 16,
    parts: [
      ball(SOURCE, 120, 100),
      ball(SECOND, 440, 100),
      receiver(RECEIVER, 380, 450),
      receiver('challenge-receiver-b', 790, 450),
    ],
    goals: [
      { kind: 'deliver', id: SOURCE, x: 380, y: 450 },
      { kind: 'deliver', id: SECOND, x: 790, y: 450 },
    ],
  },
];

export function isLevel(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= -1 && value < LEVELS.length;
}

export function levelBlueprint(index: number): Blueprint {
  const level = LEVELS[index];
  if (!level) throw new Error('Invalid level');
  return { parts: level.parts.map((part) => ({ ...part })), links: [] };
}

export function locked(id: string): boolean {
  return id.startsWith('challenge-');
}

export function partBudget(index: number): number {
  return LEVELS[index]?.budget ?? 240;
}

export function usedParts(parts: Part[]): number {
  return parts.filter((part) => !locked(part.id)).length;
}

export function reached(index: number, parts: Part[]): boolean {
  const level = LEVELS[index];
  return (
    !!level &&
    level.goals.every((goal) => {
      const p = parts.find((part) => part.id === goal.id);
      if (!p) return false;
      if (goal.kind === 'topple') return Math.abs(Math.sin(p.a)) > 0.8;
      return Math.abs(p.x - goal.x) <= 45 && Math.abs(p.y - goal.y) <= 28;
    })
  );
}
