import { isPart, type Part } from './machine.ts';

export function precisePose(part: Part, x: number, y: number, degrees: number): Part | undefined {
  const next = { ...part, x, y, a: (degrees * Math.PI) / 180 };
  return isPart(next) ? next : undefined;
}
