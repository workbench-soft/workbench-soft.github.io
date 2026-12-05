import { expect, it } from 'vitest';
import { PNEUMATIC_MISSIONS } from '../shared/machine-authored-pneumatics.ts';
import { objectiveConstraints } from './objective-constraints.ts';

it('names W04 pressure routes and AIR ports in visible objective details', () => {
  const level = PNEUMATIC_MISSIONS[0].level;
  const requirement = objectiveConstraints(level, level.goals[0]).routes[0][0];
  expect(requirement).toBe(
    'Air pressure from Air compressor AIR OUT port to Pneumatic piston AIR IN port; lasts at least 3 ticks (0.05 s).',
  );
  expect(requirement).not.toMatch(/undefined|challenge-|role-|solution-/);
});
