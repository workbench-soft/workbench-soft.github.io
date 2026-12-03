import { payload, type PartSpec } from './machine-materials.ts';

export const LINEAR_PARTS = {
  rackRail: {
    ...payload('Toothed rack carriage', 360, 20, '#9aacc3'),
    category: 'Structure',
    rack: true,
    slide: { travel: 120 },
    detail: 'Connect a pinion beside the rack to convert rotation into 120 pixels of bounded linear travel.',
  } as PartSpec,
  slideCarriage: {
    ...payload('Free slide carriage', 34, 70, '#a1bace'),
    category: 'Structure',
    slide: { travel: 100 },
    detail: 'Slides along its local right axis under gravity or applied forces; cannot rotate.',
  } as PartSpec,
  linearPusher: {
    ...payload('Linear pusher', 32, 80, '#d7b47a'),
    category: 'Power',
    slide: { travel: 150, speed: 100, force: 120 },
    detail: 'Pushes along its local right axis, up to 150 pixels, with limited motor force.',
  } as PartSpec,
  liftingCarriage: {
    ...payload('Heavy lifting carriage', 32, 110, '#9ebba9'),
    category: 'Power',
    slide: { travel: 120, speed: 60, force: 240 },
    detail: 'A slower, stronger linear actuator. Rotate it to point upward for lifting.',
  } as PartSpec,
} as const;
