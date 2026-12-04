import { payload, type PartSpec } from './machine-materials.ts';
import { BALLOON_PROFILE } from './machine-balloon-profile.ts';

export const BALLOON_PARTS = {
  balloon: {
    ...payload('Balloon', 56, 56, '#f2a3cb', true, 0.25, 0.25),
    buoyancy: BALLOON_PROFILE,
    detail:
      'Rises with 12 N of lift. Air resistance limits speed; a light spring-connected load rises, while a heavy load pulls it down.',
  } as PartSpec,
} as const;
