import { mission, part, source, deliver } from './machine-puzzle-builder.ts';

export const POWERED = [
  mission(
    'Factory shift',
    'Move the crate sideways along a horizontal conveyor. Gravity alone cannot deliver it.',
    'Place the belt underneath the crate with its right end reaching B.',
    [part('challenge-ball', 'crate', 385, 125)],
    [deliver('challenge-ball', 535, 265, 'conveyor')],
    { conveyor: 1 },
    [part('solution-belt', 'conveyor', 455, 301)],
  ),
  mission(
    'Magnetic rescue',
    'Pull the steel bearing sideways with the electromagnet. It must reach B after experiencing the magnetic field.',
    'Put the magnet near the receiver. Only iron weights and steel bearings feel its pull.',
    [part('challenge-ball', 'steel', 400, 150)],
    [deliver('challenge-ball', 505, 215, 'magnet')],
    { magnet: 1 },
    [part('solution-magnet', 'magnet', 550, 200)],
  ),
  mission(
    'A breath of air',
    'Blow the falling ball into the side receiver without a ramp or a motor wheel.',
    'Air moves in the direction the blower faces. Put it left of the falling ball.',
    [source(410, 130)],
    [deliver('challenge-ball', 510, 240, 'fan')],
    { fan: 1 },
    [part('solution-fan', 'fan', 310, 165)],
  ),
  mission(
    'Tipping point',
    'Use a freely pivoting lever to redirect the ball as it falls. The lever must physically interact with the ball.',
    'Drop the ball on the right half so its weight tilts the beam.',
    [source(530, 110)],
    [deliver('challenge-ball', 600, 380, 'lever')],
    { lever: 1 },
    [part('solution-lever', 'lever', 480, 285)],
  ),
];
