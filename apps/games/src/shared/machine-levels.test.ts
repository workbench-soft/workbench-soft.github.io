import { describe, expect, it } from 'vitest';
import { LEVELS, levelBlueprint, locked, reached, usedParts } from './machine-levels.ts';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';

describe('Machine challenges', () => {
  it('starts each mission unsolved and protects every preset', () => {
    for (const [i, level] of LEVELS.entries()) {
      const design = levelBlueprint(i);
      expect(reached(i, design.parts)).toBe(false);
      expect(design.parts.every((part) => locked(part.id))).toBe(true);
      expect(usedParts(design.parts)).toBe(0);
      for (const goal of level.goals) {
        const part = design.parts.find((p) => p.id === goal.id)!;
        if (goal.kind === 'topple') part.a = Math.PI / 2;
        else Object.assign(part, { x: goal.x, y: goal.y });
      }
      expect(reached(i, design.parts)).toBe(true);
      expect(reached(-1, design.parts)).toBe(false);
      expect(reached(i, levelBlueprint(i).parts)).toBe(false);
    }
  });

  it('does not complete the domino mission without player additions', () => {
    const design = levelBlueprint(1);
    const live = bodies(design);
    for (let i = 0; i < 180; i++) {
      step(live, design.links);
      expect(reached(1, live)).toBe(false);
    }
  });

  it('requires both deliveries in the final mission', () => {
    const design = levelBlueprint(2);
    const first = LEVELS[2].goals[0];
    Object.assign(design.parts[0], { x: first.x, y: first.y });
    expect(reached(2, design.parts)).toBe(false);
  });
});
