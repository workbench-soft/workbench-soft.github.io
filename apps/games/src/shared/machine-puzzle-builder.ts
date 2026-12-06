import type { Kind, Link, Part } from './machine.ts';
import type { Goal, Inventory, Level } from './machine-level-types.ts';
import type { RunSwitchEvent } from './machine-run-switch-events.ts';

export type ReferenceWire = [string, string] | [string, string, NonNullable<Link['targetPort']>];
export type Authored = {
  level: Level;
  solution: Part[];
  solutionWires?: ReferenceWire[];
  solutionEvents?: RunSwitchEvent[];
};
export const part = (id: string, kind: Kind, x: number, y: number, a = 0): Part => ({ id, kind, x, y, a });
export const source = (x: number, y: number, id = 'challenge-ball') => part(id, 'ball', x, y);
export const deliver = (id: string, x: number, y: number, via: Kind, motion?: Goal['motion']): Goal => ({
  id,
  x,
  y,
  kind: 'deliver',
  via,
  motion,
});
export function mission(
  title: string,
  description: string,
  hint: string,
  parts: Part[],
  goals: Goal[],
  inventory: Inventory,
  solution: Part[],
): Authored {
  return {
    level: {
      title,
      description,
      hint,
      parts,
      goals,
      inventory,
      budget: Object.values(inventory).reduce((a, b) => a + b, 0),
    },
    solution,
  };
}
