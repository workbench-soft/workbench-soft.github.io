import { part as p, type ReferenceWire } from './machine-puzzle-builder.ts';
import type { CuratedMetadata, CuratedMission } from './machine-curated-types.ts';
import type { Level, Goal } from './machine-level-types.ts';
import type { EventPattern } from './machine-goal-evidence.ts';
import type { Part } from './machine.ts';

export { p };
export const touch = (sourceId: string, targetId: string): EventPattern => ({ type: 'contact', sourceId, targetId });
export const sequence = (...events: EventPattern[]) => ({ schemaVersion: 1 as const, sequence: events });
export const delivery = (id: string, x: number, y: number, viaIds: string[], extra: Partial<Goal> = {}): Goal => ({
  kind: 'deliver',
  id,
  x,
  y,
  viaIds,
  ...extra,
});

type Recipe = {
  title: string;
  description: string;
  parts: Part[];
  goals: Goal[];
  solution: Part[];
  bindRoles?: false;
  links?: ReferenceWire[];
  limits?: Pick<Level, 'wires' | 'transmissions' | 'ropes' | 'springs' | 'completion'>;
};

export function physical(metadata: CuratedMetadata, recipe: Recipe): CuratedMission {
  const inventory: NonNullable<Level['inventory']> = {};
  for (const part of recipe.solution) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
  return {
    metadata,
    level: {
      title: recipe.title,
      description: recipe.description,
      hint: metadata.hints[0],
      difficulty: metadata.difficulty,
      parts: recipe.parts,
      goals: recipe.goals,
      budget: recipe.solution.length,
      inventory,
      evidenceRoles:
        recipe.bindRoles === false
          ? undefined
          : recipe.solution.map((part) => ({
              id: part.id.replace('solution-', 'role-'),
              kind: part.kind,
              ...(inventory[part.kind]! > 1 ? { zone: { x: part.x, y: part.y, radius: 45 } } : {}),
            })),
      ...recipe.limits,
    },
    solution: recipe.solution,
    ...(recipe.links ? { solutionWires: recipe.links } : {}),
  };
}
