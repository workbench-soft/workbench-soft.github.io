import type { Blueprint, Part } from './machine.ts';

export const LEVELS = [
  {
    title: 'The first spark',
    description: 'Guide the brass ball into the green receiver. Build a sloping route.',
    x: 650,
    y: 400,
    start: [230, 115],
    budget: 8,
  },
  {
    title: 'Across the void',
    description: 'Carry the ball over the gap to the distant receiver. Use platforms and powered parts.',
    x: 810,
    y: 300,
    start: [150, 125],
    budget: 12,
  },
  {
    title: 'The long way down',
    description: 'Build a multi-stage cascade to deliver the ball to the lower receiver.',
    x: 780,
    y: 520,
    start: [125, 105],
    budget: 16,
  },
] as const;

export const SOURCE = 'challenge-ball';
export const RECEIVER = 'challenge-receiver';

export function levelBlueprint(index: number): Blueprint {
  const level = LEVELS[index];
  if (!level) throw new Error('Invalid level');
  return {
    parts: [
      { id: SOURCE, kind: 'ball', x: level.start[0], y: level.start[1], a: 0 },
      { id: RECEIVER, kind: 'beam', x: level.x, y: level.y + 30, a: 0 },
    ],
    links: [],
  };
}

export function locked(id: string): boolean {
  return id === SOURCE || id === RECEIVER;
}

export function reached(index: number, parts: Part[]): boolean {
  const level = LEVELS[index];
  const ball = parts.find((p) => p.id === SOURCE);
  return !!level && !!ball && Math.abs(ball.x - level.x) <= 45 && Math.abs(ball.y - level.y) <= 28;
}
