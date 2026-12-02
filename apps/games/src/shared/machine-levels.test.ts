import { describe, expect, it } from 'vitest';
import { LEVELS, SOURCE, levelBlueprint, locked, reached } from './machine-levels.ts';

describe('Machine challenges', () => {
  it('starts each mission unsolved and protects the source', () => {
    for (const [i, level] of LEVELS.entries()) {
      const design = levelBlueprint(i);
      expect(reached(i, design.parts)).toBe(false);
      expect(locked(SOURCE)).toBe(true);
      const ball = design.parts[0];
      ball.x = level.x;
      ball.y = level.y;
      expect(reached(i, design.parts)).toBe(true);
      expect(reached(-1, design.parts)).toBe(false);
    }
  });
});
