import { payload, type PartSpec } from './machine-materials.ts';
import type { WheelToy } from './machine-toy-profile.ts';

function rolling(name: string, color: string, profile: WheelToy, detail: string): PartSpec {
  const w = 2 * (profile.axleX + profile.radius + 3);
  const h = 2 * (profile.axleY + profile.radius);
  return {
    ...payload(name, w, h, color, false, profile.torque > 14 ? 1.45 : 0.85, 0.08),
    category: 'Power',
    toy: profile,
    fixtures: [
      { x: 0, y: -4, w, h: 18, angle: 0 },
      { x: 2, y: -13, w: w * 0.48, h: 6, angle: 0 },
    ],
    detail,
  };
}

function cart(name: string, color: string, radius: number, speed: number, torque: number): PartSpec {
  return rolling(
    name,
    color,
    { mode: 'cart', radius, axleX: radius + 13, axleY: 9, speed, torque },
    'A powered toy cart on two driven wheels. It carries or pushes loads until the workshop stops.',
  );
}

function windup(name: string, color: string, speed: number, torque: number, charge: number) {
  return rolling(
    name,
    color,
    { mode: 'windup', radius: 9, axleX: 22, axleY: 9, speed, torque, charge },
    'The clockwork drive runs for ' + (charge / 60).toFixed(1) + ' seconds, then the wheels coast.',
  );
}

function mouse(name: string, color: string, reach: number, speed: number) {
  return rolling(
    name,
    color,
    { mode: 'bait', radius: 8, axleX: 17, axleY: 9, speed, torque: 7, reach },
    'The mouse moves toward toy cheese within ' +
      reach +
      ' px of its forward side. It stops driving when the bait leaves reach.',
  );
}

function jumper(name: string, color: string, density: number, jumpSpeed: number, cooldown: number): PartSpec {
  return {
    ...payload(name, 56, 36, color, false, density, 0.14),
    category: 'Power',
    toy: { mode: 'jump', jumpSpeed, cooldown },
    detail: 'This spring toy hops when it finds support below. A cooldown separates each jump.',
  };
}

export const TOY_PARTS = {
  toyRoadster: cart('Toy roadster', '#daa091', 9, 12, 9),
  toyHauler: cart('Toy hauler', '#8cbeb6', 12, 7, 20),
  toyReverseCart: cart('Reverse toy cart', '#b0a2d3', 10, -8, 12),
  sprintWindup: windup('Wind-up sprinter', '#e5ba88', 13, 10, 90),
  touringWindup: windup('Wind-up tourer', '#99adce', 8, 10, 180),
  cargoWindup: windup('Wind-up hauler', '#9dc7af', 6, 19, 240),
  baitMouse: mouse('Toy mouse', '#bca9c4', 160, 8),
  scoutMouse: mouse('Scout mouse', '#d3b29b', 255, 10),
  toyCheese: {
    ...payload('Toy cheese', 28, 23, '#ebcd82', false, 0.22, 0.16),
    detail: 'Loose bait for toy mice. Place it ahead of a mouse to make the mouse drive toward it.',
  },
  springJumper: jumper('Spring jumper', '#9fc8a2', 0.86, 4.7, 75),
  cargoJumper: jumper('Heavy spring jumper', '#baa9d5', 1.9, 5.6, 105),
} as const satisfies Record<string, PartSpec>;
