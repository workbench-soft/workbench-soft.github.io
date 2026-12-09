import type { EventPattern } from './machine-goal-evidence.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';
import type { Kind, Part } from './machine.ts';
import { MAGNETIC_TRIP_TEXT } from './machine-w04-mission-copy-fields.ts';
import { BLOWN_DELAY_TEXT, REPELLED_PLATE_TEXT } from './machine-w04-mission-copy-combined.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

type Stage = Readonly<{ field: Part; trip: Part; delay?: Part }>;
const WHEEL = { id: 'challenge-wheel', x: 600, y: 90 } as const;
const signal = (sourceId: string, targetId: string): EventPattern => ({
  type: 'signal-high',
  sourceId,
  targetId,
  sourcePort: 'signal-out',
  targetPort: 'signal-in',
});

// A field moves the payload into a physical switch; only that contact may power the wheel.
function fieldTrip([title, description, hint]: MissionText, payload: Part, stage: Stage): Authored {
  const parts = [stage.field, stage.trip, ...(stage.delay ? [stage.delay] : [])];
  const tripTarget = stage.delay ? 'role-delay' : WHEEL.id;
  const sequence: EventPattern[] = [
    { type: 'field', sourceId: 'role-field', targetId: payload.id },
    { type: 'contact', sourceId: 'role-trip', targetId: payload.id },
    signal('role-trip', tripTarget),
    ...(stage.delay ? [signal('role-delay', WHEEL.id)] : []),
  ];
  const puzzle = mission(
    title,
    description,
    hint,
    [payload, part(WHEEL.id, 'switchedWheel', WHEEL.x, WHEEL.y)],
    [{ ...WHEEL, kind: 'spin', spin: -1, evidence: { schemaVersion: 1, sequence } }],
    Object.fromEntries(parts.map(({ kind }) => [kind, 1])) as Partial<Record<Kind, number>>,
    parts,
  );
  puzzle.level.evidenceRoles = [
    { id: 'role-field', kind: stage.field.kind },
    { id: 'role-trip', kind: stage.trip.kind },
    ...(stage.delay ? [{ id: 'role-delay', kind: stage.delay.kind }] : []),
  ];
  puzzle.solutionWires = stage.delay
    ? [
        [stage.trip.id, stage.delay.id],
        [stage.delay.id, WHEEL.id],
      ]
    : [[stage.trip.id, WHEEL.id]];
  puzzle.level.wires = puzzle.solutionWires.length;
  return puzzle;
}

// Append-only W04/M06 combined missions; earlier published IDs stay unchanged.
export const W04_COMBINED_MISSIONS: readonly Authored[] = [
  fieldTrip(MAGNETIC_TRIP_TEXT.en, part('challenge-ball', 'steel', 400, 150), {
    field: part('solution-field', 'steelMagnet', 510, 170),
    trip: part('solution-trip', 'limitSwitch', 475, 205),
  }),
  fieldTrip(REPELLED_PLATE_TEXT.en, part('challenge-ball', 'weight', 420, 150), {
    field: part('solution-field', 'ironRepeller', 320, 150),
    trip: part('solution-trip', 'pressureSwitch', 470, 240),
  }),
  fieldTrip(BLOWN_DELAY_TEXT.en, source(410, 130), {
    field: part('solution-field', 'narrowFan', 310, 130),
    trip: part('solution-trip', 'limitSwitch', 520, 175),
    delay: part('solution-delay', 'timerFast', 420, 60),
  }),
];
