// Shared helpers of the G11 missions.
import { part, type Authored } from './machine-puzzle-builder.ts';
import { surpriseCopy } from '../kinetic/surprise-copy.ts';

export const en = surpriseCopy('en');
export const floor = (x: number, id = 'challenge-floor') => part(id, 'longBeam', x, 470);
export const text = (
  key: 'scissorsLesson' | 'needleLesson' | 'jackLesson' | 'delayLesson' | 'windupLesson' | 'combined',
) => [en[key].title, en[key].description, en[key].hint] as const;
export const fill = (x: number, y: number) => [
  { id: 'challenge-basket', kind: 'fill' as const, via: 'ball' as const, x, y },
];
export function linked(
  puzzle: Authored,
  links: [string, string][],
  counts: { ropes?: number; wires?: number; belts?: number },
) {
  if (counts.ropes) puzzle.level.ropes = counts.ropes;
  if (counts.wires) puzzle.level.wires = counts.wires;
  if (counts.belts) puzzle.level.transmissions = counts.belts;
  puzzle.solutionWires = links;
  return puzzle;
}
