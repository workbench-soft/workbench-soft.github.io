import type { EventPattern } from './machine-goal-evidence.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

type LogicKind = 'xorGate' | 'nandGate' | 'norGate' | 'setResetLatch' | 'tickRegister';

const read = (
  type: 'signal-high' | 'signal-low',
  sourceId: string,
  targetId: string,
  targetPort: 'signal-in' | 'set' | 'reset' = 'signal-in',
): EventPattern => ({ type, sourceId, targetId, sourcePort: 'signal-out', targetPort });

function logic(kind: LogicKind, title: string, description: string, hint: string): Authored {
  const register = kind === 'tickRegister';
  const latch = kind === 'setResetLatch';
  const inputs = [
    register
      ? part('challenge-a', 'clock', 100, 100)
      : { ...part('challenge-a', 'manualSwitch', 100, 100), switchOn: kind !== 'norGate' },
    ...(register ? [] : [part('challenge-b', 'manualSwitch', 100, 200)]),
  ];
  const evidence = register
    ? [
        read('signal-high', 'challenge-a', 'role-logic'),
        { ...read('signal-high', 'role-logic', 'challenge-motor'), minDelay: 1, maxDelay: 1 },
      ]
    : [{ ...read('signal-low', 'challenge-b', 'role-logic', latch ? 'reset' : 'signal-in'), minDuration: 12 }];
  const puzzle = mission(
    title,
    description,
    hint,
    [...inputs, part('challenge-motor', 'switchedWheel', 500, 100)],
    [
      {
        id: 'challenge-motor',
        kind: 'spin',
        x: 500,
        y: 100,
        spin: -1,
        evidence: {
          schemaVersion: 1,
          sequence: evidence,
          ...(register
            ? {}
            : {
                forbidden: [
                  // These fixed switches are the only sources that can bypass the placed logic.
                  read('signal-high', 'challenge-a', 'challenge-motor'),
                  read('signal-high', 'challenge-b', 'challenge-motor'),
                ],
              }),
        },
      },
    ],
    { [kind]: 1 },
    [part('solution-logic', kind, 300, 100)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-logic', kind }];
  puzzle.level.wires = register ? 2 : 3;
  puzzle.solutionWires = [latch ? ['challenge-a', 'solution-logic', 'set'] : ['challenge-a', 'solution-logic']];
  if (!register)
    puzzle.solutionWires.push(latch ? ['challenge-b', 'solution-logic', 'reset'] : ['challenge-b', 'solution-logic']);
  puzzle.solutionWires.push(['solution-logic', 'challenge-motor']);
  return puzzle;
}

export const LOGIC_EXAMPLES = [
  logic(
    'xorGate',
    'Exactly one',
    'Run the wheel with exactly one of two inputs high.',
    'Wire both switches to XOR, then wire XOR to the wheel.',
  ),
  logic(
    'nandGate',
    'Not both',
    'Run the wheel unless both inputs are high.',
    'Wire both switches to NAND, then wire NAND to the wheel.',
  ),
  logic(
    'norGate',
    'Both quiet',
    'Run the wheel only while both connected inputs are low.',
    'Wire both OFF switches to NOR, then wire NOR to the wheel.',
  ),
  logic(
    'setResetLatch',
    'Set without reset',
    'Run the wheel with SET high and RESET connected low for at least 12 ticks.',
    'Connect ON to SET, OFF to RESET, then latch OUT to the wheel.',
  ),
  logic(
    'tickRegister',
    'One tick later',
    'Pass the clock signal to the wheel exactly one simulation tick later.',
    'Wire the clock to the tick register, then wire its output to the wheel.',
  ),
];
