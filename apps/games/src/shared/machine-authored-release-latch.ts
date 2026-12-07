import { mission, part, type Authored } from './machine-puzzle-builder.ts';

export function releaseLatchMission(): Authored {
  const puzzle = mission(
    'Release under load',
    'Use the falling iron weight to trigger a hinged gate. The gate must swing freely after receiving the release signal.',
    'Place a pressure plate beneath the iron weight and wire it to the gate.',
    [part('challenge-weight', 'weight', 180, 100), part('challenge-gate', 'releaseLatch', 520, 240)],
    [
      {
        id: 'challenge-gate',
        kind: 'spin',
        x: 520,
        y: 240,
        spin: 0.5,
        evidence: {
          schemaVersion: 1,
          sequence: [
            {
              type: 'signal-high',
              sourceId: 'role-trigger',
              targetId: 'challenge-gate',
              sourcePort: 'signal-out',
              targetPort: 'signal-in',
            },
          ],
        },
      },
    ],
    { pressureSwitch: 1 },
    [part('solution-trigger', 'pressureSwitch', 180, 180)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-trigger', kind: 'pressureSwitch' }];
  puzzle.level.wires = 1;
  puzzle.solutionWires = [['solution-trigger', 'challenge-gate']];
  return puzzle;
}
