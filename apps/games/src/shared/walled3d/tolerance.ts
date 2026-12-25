import type { CuratedMission } from '../machine-curated-types.ts';
import type { Part } from '../machine.ts';
import { fromAngles, toAngles } from '../../kinetic/spatial/rotation.ts';
import { outcome } from './outcome.ts';

// Test helpers for CH05.
/** CH04 and CH05 ask that each part may stand 8 units and 5 degrees off its reference. */
const TOLERANCE = { position: 8, degrees: 5 } as const;

/** Every single move of one part: along x, y and z, and in each angle the inspector shows. */
function offsets(part: Part): (readonly [string, Part])[] {
  const moves = (['x', 'y', 'z'] as const).flatMap((key) =>
    [1, -1].map((sign) => {
      const by = sign * TOLERANCE.position;
      return [`${key} ${by}`, { ...part, [key]: (part[key] ?? 0) + by }] as const;
    }),
  );
  const angles = toAngles(part.q ?? [0, 0, 0, 1]);
  const turns = (['yaw', 'pitch', 'roll'] as const).flatMap((key) =>
    [1, -1].map((sign) => {
      const by = sign * TOLERANCE.degrees;
      const q = [...fromAngles({ ...angles, [key]: angles[key] + by })] as Part['q'];
      return [`${key} ${by}`, { ...part, q }] as const;
    }),
  );
  return [...moves, ...turns];
}

/** The single moves within the tolerance that don't win, by part and direction. */
export async function refusedOffsets(mission: CuratedMission) {
  const refused: string[] = [];
  for (const part of mission.solution)
    for (const [name, moved] of offsets(part)) {
      const solution = mission.solution.map((item) => (item === part ? moved : item));
      const result = await outcome(mission, solution);
      if (result !== 'won') refused.push(`${part.id} ${name}: ${result}`);
    }
  return refused;
}
