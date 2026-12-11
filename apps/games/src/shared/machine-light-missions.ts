import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { linked } from './machine-appliance-missions.ts';
import { lightCopy } from '../kinetic/light-copy.ts';

const en = lightCopy('en');
const lit = (id: string, x: number, y: number) => [
  { id, kind: 'state' as const, state: 'on' as const, holdTicks: 10, x, y },
];

// Training 1: a laser on the socket, a mirror turns the beam up past the wall onto the sensor.
const mirrorTrick = linked(
  mission(
    en.mirrorTrick.title,
    en.mirrorTrick.description,
    en.mirrorTrick.hint,
    [
      { ...part('challenge-socket', 'wallSocket', 60, 380), switchOn: true },
      part('challenge-wall', 'wall', 420, 170),
      part('challenge-eye', 'lightSensor', 560, 100),
    ],
    lit('challenge-eye', 560, 100),
    { laser: 1, mirror: 1 },
    [part('solution-laser', 'laser', 160, 380), { ...part('solution-mirror', 'mirror', 560, 380), a: -Math.PI / 4 }],
  ),
  [],
  [['challenge-socket', 'solution-laser']],
);

// Training 2: sunlight through the magnifier lights the fuse at its focus.
const burningGlass = mission(
  en.burningGlass.title,
  en.burningGlass.description,
  en.burningGlass.hint,
  [part('challenge-sun', 'sunWindow', 400, 40), part('challenge-fuse', 'fuse', 400, 400)],
  [{ id: 'challenge-fuse', kind: 'light', x: 400, y: 400 }],
  { magnifier: 1 },
  [part('solution-lens', 'magnifier', 400, 280)],
);

// Training 3: the falling ball presses the flashlight button; its beams reach the sensor.
const torchButton = mission(
  en.torchButton.title,
  en.torchButton.description,
  en.torchButton.hint,
  [part('challenge-ball', 'steel', 300, 100), part('challenge-eye', 'lightSensor', 600, 380)],
  lit('challenge-eye', 600, 380),
  { flashlight: 1 },
  [part('solution-torch', 'flashlight', 300, 380)],
);

// Combined: the ball flips the socket, the laser splits in the prism, the lower beam powers
// the solar panel, the panel runs the motor, and its belt fan blows the cork into the corner.
const solarRelay = linked(
  mission(
    en.solarRelay.title,
    en.solarRelay.description,
    en.solarRelay.hint,
    [
      part('challenge-ball', 'steel', 60, 20),
      part('challenge-socket', 'wallSocket', 60, 160),
      part('challenge-laser', 'laser', 140, 90),
      part('challenge-prism', 'prism', 250, 90),
      part('challenge-motor', 'electricMotor', 340, 200),
      part('challenge-fan', 'beltFan', 430, 303),
      part('challenge-shelf', 'shortBeam', 520, 330),
      part('challenge-cargo', 'cork', 520, 303),
      part('challenge-floor', 'longBeam', 640, 420),
      part('challenge-wall', 'wall', 760, 380),
    ],
    [{ id: 'challenge-cargo', kind: 'deliver', x: 725, y: 393 }],
    { solarPanel: 1 },
    [{ ...part('solution-panel', 'solarPanel', 420, 156), a: -0.36 }],
  ),
  [['challenge-motor', 'challenge-fan']],
  [
    ['challenge-socket', 'challenge-laser'],
    ['solution-panel', 'challenge-motor'],
  ],
);

/** G10: three lessons and one combined mission. */
export const LIGHT_MISSIONS: Authored[] = [mirrorTrick, burningGlass, torchButton, solarRelay];
