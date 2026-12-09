import { payload, type PartSpec } from './machine-materials.ts';

function pivot(name: string, width: number, profile: Partial<PartSpec>, detail: string): PartSpec {
  return {
    ...payload(name, width, 18, '#c5ad83', false, 1.24, 0.09),
    category: 'Structure',
    pivot: true,
    detail,
    ...profile,
  };
}

function seesaw(name: string, width: number, limit: number) {
  return pivot(
    name,
    width,
    { pivotLimit: limit },
    'Balanced at the central pivot. Deliver a load to one end to tip the opposite end up.',
  );
}

function door(name: string, width: number, edge: number, range: number) {
  return pivot(
    name,
    width,
    {
      pivotOffset: edge * (width / 2 - 9),
      pivotTravel: edge < 0 ? { min: 0, max: range } : { min: -range, max: 0 },
    },
    'An edge-mounted door opens along its permitted arc and stops at the closed position.',
  );
}

function counterweight(name: string, width: number, offset: number, bias: number) {
  return pivot(
    name,
    width,
    { pivotOffset: offset, massOffsetX: bias, pivotLimit: 0.7 },
    'Internal ballast offsets the lever’s balance. Apply cargo on the light arm to lift the marked end.',
  );
}

function pendulum(name: string, width: number, density: number, bias: number) {
  return pivot(
    name,
    width,
    {
      pivotOffset: -width / 2 + 9,
      massOffsetX: bias,
      pivotLimit: Math.PI,
      density,
    },
    'Hangs from one end and swings under gravity. Length and mass affect how it pushes nearby cargo.',
  );
}

export const BALANCED_PIVOTS = {
  compactSeesaw: seesaw('Compact seesaw', 108, 0.82),
  shallowSeesaw: seesaw('Shallow-travel seesaw', 156, 0.26),
};

export const SWING_DOORS = {
  compactSwingDoor: door('Compact swing door', 76, -1, 1.48),
  wideSwingDoor: door('Wide swing door', 136, -1, 1.48),
  reverseSwingDoor: door('Reverse swing door', 108, 1, 1.48),
  narrowSwingDoor: door('Short-travel swing door', 110, -1, 0.52),
};

export const COUNTERWEIGHT_LEVERS = {
  lightCounterLever: counterweight('Light counterweighted lever', 136, -24, -39),
  heavyCounterLever: counterweight('Heavy counterweighted lever', 188, -34, -66),
  reverseCounterLever: counterweight('Reverse counterweighted lever', 180, 31, 55),
};

export const PENDULUMS = {
  shortPendulum: pendulum('Short pendulum', 80, 1.15, 13),
  longPendulum: pendulum('Long pendulum', 186, 1.15, 49),
  heavyPendulum: pendulum('Heavy pendulum', 132, 2.5, 40),
};

export const PIVOT_VARIANTS = { ...BALANCED_PIVOTS, ...SWING_DOORS, ...COUNTERWEIGHT_LEVERS, ...PENDULUMS };
