import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import type { Kind } from './machine.ts';
import type { EventPattern } from './machine-goal-evidence.ts';

function repulsion(kind: Kind, target: 'steel' | 'weight', switched = false): Authored {
  const material = target === 'steel' ? 'Steel' : 'Iron';
  const electrical: EventPattern[] = switched
    ? [
        {
          type: 'signal-high',
          sourceId: 'challenge-sensor',
          targetId: 'role-timer',
          sourcePort: 'signal-out',
          targetPort: 'signal-in',
        },
      ]
    : [];
  const puzzle = mission(
    material + (switched ? ' repulsion on cue' : ' repulsion'),
    switched
      ? 'Let the falling trigger start a short delay, then repel the metal payload into its receiver.'
      : 'Push the metal payload away with a selective repelling field. The magnetic force points outward.',
    switched
      ? 'Place the repeller at (320, 170), add a 0.1 s timer, and wire sensor → timer → repeller.'
      : 'Place the repeller at (320, 150), to the left of the payload. The arrows point away from it.',
    [
      part('challenge-ball', target, 420, 150),
      ...(switched ? [source(170, 80, 'challenge-trigger'), part('challenge-sensor', 'sensor', 170, 115)] : []),
    ],
    [
      {
        id: 'challenge-ball',
        kind: 'deliver',
        x: switched ? 450 : 460,
        y: switched ? 245 : 215,
        tolerance: { x: 20, y: 25 },
        viaIds: switched ? ['challenge-sensor', 'role-timer', 'role-field'] : ['role-field'],
        evidence: {
          schemaVersion: 1,
          sequence: [
            ...electrical,
            { type: 'field', sourceId: 'role-field', targetId: 'challenge-ball', ...(switched ? { minDelay: 6 } : {}) },
          ],
        },
      },
    ],
    { [kind]: 1, ...(switched ? { timerFast: 1 } : {}) },
    [
      part('solution-field', kind, 320, switched ? 170 : 150),
      ...(switched ? [part('solution-timer', 'timerFast', 250, 100)] : []),
    ],
  );
  puzzle.level.evidenceRoles = [
    { id: 'role-field', kind },
    ...(switched ? [{ id: 'role-timer', kind: 'timerFast' as const }] : []),
  ];
  if (switched) {
    puzzle.level.wires = 2;
    puzzle.solutionWires = [
      ['challenge-sensor', 'solution-timer'],
      ['solution-timer', 'solution-field'],
    ];
  }
  return puzzle;
}

// New append-only missions: previous published IDs and reference recipes stay unchanged.
export const REPULSION_MISSIONS = [
  repulsion('steelRepeller', 'steel'),
  repulsion('ironRepeller', 'weight'),
  repulsion('switchedSteelRepeller', 'steel', true),
  repulsion('switchedIronRepeller', 'weight', true),
];
