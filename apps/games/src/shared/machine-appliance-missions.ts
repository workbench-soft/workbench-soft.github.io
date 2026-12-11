import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { applianceCopy } from '../kinetic/appliance-copy.ts';

const en = applianceCopy('en');

export function linked(puzzle: Authored, belts: [string, string][], wires: [string, string][]): Authored {
  if (belts.length) puzzle.level.transmissions = belts.length;
  puzzle.level.wires = wires.length;
  puzzle.solutionWires = [...belts, ...wires];
  return puzzle;
}

// Training 1: the falling steel ball flips the socket; the toaster pops the brick onto the shelf.
const toast = linked(
  mission(
    en.toast.title,
    en.toast.description,
    en.toast.hint,
    [
      part('challenge-ball', 'steel', 200, 100),
      part('challenge-socket', 'wallSocket', 200, 300),
      part('challenge-lamp', 'deskLamp', 300, 300),
      { ...part('challenge-cargo', 'brick', 410, 341), a: 0.25 },
      part('challenge-shelf', 'shortBeam', 520, 320),
      part('challenge-wall', 'wall', 570, 260),
    ],
    [{ id: 'challenge-cargo', kind: 'deliver', x: 510, y: 297 }],
    { toaster: 1 },
    [{ ...part('solution-toaster', 'toaster', 400, 380), a: 0.25 }],
  ),
  [],
  [['challenge-socket', 'solution-toaster']],
);

// Training 2: one socket feeds the vacuum and the mixer fan through the power strip.
const sweep = linked(
  mission(
    en.sweep.title,
    en.sweep.description,
    en.sweep.hint,
    [
      { ...part('challenge-socket', 'wallSocket', 60, 380), switchOn: true },
      part('challenge-mixer', 'kitchenMixer', 140, 230),
      part('challenge-fan', 'beltFan', 210, 303),
      part('challenge-shelf', 'shortBeam', 300, 330),
      part('challenge-cargo', 'cork', 300, 303),
      { ...part('challenge-floor', 'longBeam', 450, 420), a: -0.06 },
      part('challenge-stop', 'wall', 318, 470),
      { ...part('challenge-vacuum', 'vacuumCleaner', 520, 200), a: Math.PI / 2 },
      part('challenge-wall', 'wall', 620, 330),
    ],
    [{ id: 'challenge-cargo', kind: 'deliver', x: 520, y: 258 }],
    { powerStrip: 1 },
    [part('solution-strip', 'powerStrip', 160, 380)],
  ),
  [['challenge-mixer', 'challenge-fan']],
  [
    ['challenge-socket', 'solution-strip'],
    ['solution-strip', 'challenge-vacuum'],
    ['solution-strip', 'challenge-mixer'],
  ],
);

// Combined: Tina's wheel turns the generator; its power runs the motor that turns the fan.
const plant = linked(
  mission(
    en.plant.title,
    en.plant.description,
    en.plant.hint,
    [
      part('challenge-wheel', 'runnerWheel', 120, 300),
      part('challenge-generator', 'beltGenerator', 250, 300),
      part('challenge-strip', 'powerStrip', 250, 400),
      part('challenge-fan', 'beltFan', 430, 303),
      part('challenge-shelf', 'shortBeam', 520, 330),
      part('challenge-cargo', 'cork', 520, 303),
      part('challenge-floor', 'longBeam', 640, 420),
      part('challenge-wall', 'wall', 760, 380),
    ],
    [{ id: 'challenge-cargo', kind: 'deliver', x: 725, y: 393 }],
    { electricMotor: 1 },
    [part('solution-motor', 'electricMotor', 340, 200)],
  ),
  [
    ['challenge-wheel', 'challenge-generator'],
    ['solution-motor', 'challenge-fan'],
  ],
  [
    ['challenge-generator', 'challenge-strip'],
    ['challenge-strip', 'solution-motor'],
  ],
);

export const APPLIANCE_MISSIONS = [toast, sweep, plant];
