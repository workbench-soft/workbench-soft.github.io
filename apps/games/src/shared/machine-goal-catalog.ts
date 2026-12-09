import { compoundDimensions, fixtureSegment } from './machine-compound-geometry.ts';
import { payload, structure, type PartSpec } from './machine-materials.ts';

function basket(name: string, w: number, h: number, friction: number, restitution: number): PartSpec {
  const fixtures = [
    { x: 0, y: h / 2 - 4, w, h: 8, angle: 0 },
    { x: -w / 2 + 4, y: -4, w: 8, h: h - 8, angle: 0 },
    { x: w / 2 - 4, y: -4, w: 8, h: h - 8, angle: 0 },
  ];
  return {
    ...structure(name, w, h, '#91c5ad', friction, restitution),
    fixtures,
    detail: 'An open container with a solid bottom and two side walls to retain arriving cargo.',
  };
}

function sorter(name: string, mouth: number, slot: number, height: number): PartSpec {
  const fixtures = [
    fixtureSegment(-mouth / 2, -height / 2, -slot / 2, height / 2, 8),
    fixtureSegment(mouth / 2, -height / 2, slot / 2, height / 2, 8),
  ];
  const size = compoundDimensions(fixtures);
  return {
    ...structure(name, size.w, size.h, '#baa7d3', 0.8, 0.03),
    fixtures,
    detail: 'A sizing slot passes cargo that fits the opening and catches larger cargo on the sloping jaws.',
  };
}

function scale(name: string, threshold: number): PartSpec {
  return {
    ...structure(name, 120, 18, '#bfd0b2', 0.8, 0.02),
    category: 'Power',
    signal: 'sensor',
    sensorMode: 'pressure',
    sensorMass: threshold,
    detail: 'A solid weighing platform. HIGH while supported cargo reaches the marked mass threshold.',
  };
}

export const GOAL_BASKETS = {
  marbleBasket: basket('Marble basket', 55, 37, 0.55, 0.04),
  paddedBasket: basket('Padded cargo basket', 88, 52, 1.3, 0),
  wideBasket: basket('Wide cargo container', 144, 74, 0.68, 0.12),
};
const GOAL_SORTERS = {
  marbleSizer: sorter('Marble sizing slot', 106, 43, 64),
  squareSizer: sorter('Crate sizing slot', 172, 72, 81),
};
const GOAL_SCALES = { lightScale: scale('Light cargo scale', 0.7), heavyScale: scale('Heavy cargo scale', 4.2) };

export const GOAL_PARTS = {
  ...GOAL_BASKETS,
  ...GOAL_SORTERS,
  ...GOAL_SCALES,
  finishBell: {
    ...structure('Finish bell', 52, 44, '#e2ba77', 0.24, 0.45),
    detail: 'A strike rings the bell and sends lightweight cargo back into play.',
  },
  finishGong: {
    ...structure('Finish gong', 88, 88, '#ceb88b', 0.48, 0.25, true),
    detail: 'A wider target with a lower ring and a milder bounce than the bell.',
  },
  finishSensor: {
    ...structure('Finish beam', 36, 70, '#98cbbd'),
    category: 'Power',
    signal: 'sensor',
    detail: 'The beam reports HIGH after cargo crosses it and clears on Reset.',
  },
  finishCounter: {
    ...structure('Finish counter · 2', 78, 42, '#d8a89b'),
    category: 'Power',
    signal: 'counter',
    countTarget: 2,
    detail: 'Counts rising inputs and holds HIGH from the second pulse until Reset.',
  },
  finishFlag: {
    ...payload('Finish flag', 110, 25, '#e9a6a2'),
    category: 'Power',
    pivot: true,
    pivotOffset: -45,
    pivotLimit: 0.73,
    releaseLatch: true,
    signal: 'actuator',
    detail: 'Holds position until a HIGH input drops the flag. Reset raises it again.',
  },
  squeakPad: {
    ...structure('Squeak pad', 96, 20, '#e2a0bf', 0.95, 0.55),
    detail: 'A soft, springy finish pad squeaks when a load lands on it.',
  },
} as const satisfies Record<string, PartSpec>;
