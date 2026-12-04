import { mission, part, source, deliver, type Authored } from './machine-puzzle-builder.ts';
import { HYBRID } from './machine-authored-hybrid.ts';
import { INVERTER } from './machine-authored-inverter.ts';
import { MECHANICAL } from './machine-authored-transmissions.ts';
import { LOGIC } from './machine-authored-logic.ts';
import { CIRCUITS } from './machine-authored-circuits.ts';
import { POWERED } from './machine-authored-powered.ts';
import { WELD_MISSIONS } from './machine-authored-weld.ts';
import { RACK_MISSION } from './machine-authored-rack.ts';
import { CLUTCH_MISSION } from './machine-authored-clutch.ts';
import { SPRING_MISSIONS } from './machine-authored-springs.ts';
import { TORQUE_MISSIONS } from './machine-authored-torque.ts';
import { WINCH_MISSIONS } from './machine-authored-winch.ts';
import { HOIST_MISSION } from './machine-authored-hoist.ts';
import { LINEAR_MISSIONS } from './machine-authored-linear.ts';
import { ROPE_MISSION } from './machine-authored-rope.ts';
import { OFFSET_LEVER_MISSIONS } from './machine-authored-offset-levers.ts';
import { ROTOR_RATIOS } from './machine-authored-rotor-ratios.ts';
import { HAMSTER_MISSIONS } from './machine-authored-hamster.ts';
import { FIELD_MISSIONS } from './machine-authored-fields.ts';
import { ELECTRICAL_TRAINING } from './machine-authored-electrical.ts';
import { ADVANCED } from './machine-authored-advanced.ts';
import { CATALOGUE_EXAMPLES } from './machine-authored-catalogue-examples.ts';
import { W04_MISSIONS } from './machine-authored-w04.ts';
import { REVERSIBLE_WINCH_MISSION } from './machine-authored-reversible-winch.ts';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';

// Stable negative IDs distinguish authored puzzles from existing procedural room saves.
export const AUTHORED = [
  mission(
    'Hamster express',
    'Use one spinning hamster wheel to redirect the falling brass ball to the receiver on the right. Direct delivery does not count.',
    'Place the wheel below and slightly left of the falling ball. Its curved edge sends the ball sideways.',
    [source(520, 110)],
    [deliver('challenge-ball', 574, 344, 'hamster')],
    { hamster: 1 },
    [part('solution-wheel', 'hamster', 480, 300)],
  ),
  mission(
    'Against gravity',
    'Send the ball back UP through the target. It must bounce off your trampoline first.',
    'Put the trampoline directly under the falling ball, with enough space for it to build speed.',
    [source(480, 100)],
    [deliver('challenge-ball', 480, 175, 'trampoline', 'up')],
    { trampoline: 1 },
    [part('solution-trampoline', 'trampoline', 480, 350)],
  ),
  mission(
    'Bank shot',
    'Use the bouncer like a billiards cushion. The ball must strike it and enter the side receiver.',
    'Rotate the bouncer so the ball strikes an inclined face instead of a horizontal surface.',
    [source(480, 110)],
    [deliver('challenge-ball', 562, 220, 'bumper')],
    { bumper: 1 },
    [part('solution-bumper', 'bumper', 480, 300, 0.65)],
  ),
  mission(
    'The twins',
    'Bounce both balls back up into their individual receivers at the same time. Only two trampolines are available.',
    'Keep the two bounce paths independent and at the same height.',
    [source(300, 100), source(660, 100, 'challenge-ball-b')],
    [
      deliver('challenge-ball', 300, 175, 'trampoline', 'up'),
      deliver('challenge-ball-b', 660, 175, 'trampoline', 'up'),
    ],
    { trampoline: 2 },
    [part('solution-left', 'trampoline', 300, 350), part('solution-right', 'trampoline', 660, 350)],
  ),
  ...ADVANCED,
  ...POWERED,
  ...CIRCUITS,
  ...LOGIC,
  ...MECHANICAL,
  INVERTER,
  ...HYBRID,
  // Append only: published negative mission IDs are persisted in room records.
  ...ROTOR_RATIOS,
  ...OFFSET_LEVER_MISSIONS,
  ROPE_MISSION,
  ...LINEAR_MISSIONS,
  HOIST_MISSION,
  ...WINCH_MISSIONS,
  ...HAMSTER_MISSIONS,
  ...SPRING_MISSIONS,
  ...TORQUE_MISSIONS,
  CLUTCH_MISSION,
  ...FIELD_MISSIONS,
  RACK_MISSION,
  ...ELECTRICAL_TRAINING,
  ...CATALOGUE_EXAMPLES,
  ...WELD_MISSIONS,
  REVERSIBLE_WINCH_MISSION,
  ...W04_MISSIONS,
  ...CURATED_CIRCUIT_MISSIONS,
  ...CURATED_PHYSICAL_MISSIONS,
] as const;

export const authoredId = (index: number) => -2 - index;
export const authoredAt = (id: number): Authored | undefined => AUTHORED[-2 - id];
