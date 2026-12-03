import type { EventPattern } from './machine-goal-evidence.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

type TimingKind =
  | 'relay'
  | 'timerSecond'
  | 'timerLong'
  | 'edgeDetector'
  | 'pulseGenerator'
  | 'counterThree'
  | 'debounce';

function timing(kind: TimingKind, title: string, firstTick: number, duration: number, clock: boolean): Authored {
  const source = clock
    ? part('challenge-source', 'clock', 100, 100)
    : { ...part('challenge-source', 'manualSwitch', 100, 100), switchOn: true };
  const evidence: EventPattern = {
    type: 'signal-high',
    sourceId: 'role-stage',
    targetId: 'challenge-wheel',
    sourcePort: 'signal-out',
    targetPort: 'signal-in',
    minTick: firstTick,
    maxTick: firstTick,
    minDuration: duration,
  };
  const puzzle = mission(
    title,
    'Send a high signal to the wheel beginning at tick ' + firstTick + ' for at least ' + duration + ' ticks.',
    'Place the timing component at (300, 100). Wire the source through it to the wheel.',
    [source, part('challenge-wheel', 'switchedWheel', 500, 100)],
    [
      {
        id: 'challenge-wheel',
        kind: 'spin',
        x: 500,
        y: 100,
        spin: -1,
        evidence: { schemaVersion: 1, sequence: [evidence] },
      },
    ],
    { [kind]: 1 },
    [part('solution-stage', kind, 300, 100)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-stage', kind }];
  puzzle.level.wires = 2;
  puzzle.solutionWires = [
    ['challenge-source', 'solution-stage'],
    ['solution-stage', 'challenge-wheel'],
  ];
  return puzzle;
}

export const TIMING_EXAMPLES = [
  timing('relay', 'Immediate relay', 1, 12, false),
  timing('timerSecond', 'One second delay', 61, 12, false),
  timing('timerLong', 'Two seconds delay', 121, 12, false),
  timing('edgeDetector', 'Catch the edge', 1, 1, true),
  timing('pulseGenerator', 'Six tick pulse', 1, 6, true),
  timing('counterThree', 'Third pulse', 121, 12, true),
  timing('debounce', 'Stable input', 6, 12, false),
];
