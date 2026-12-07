import { structure } from './machine-materials.ts';

export const BRAKING_SURFACES = {
  rubberBrake: {
    ...structure('Rubber braking track', 150, 16, '#759884', 2, 0.02),
    detail: 'High-friction rubber braking surface that slows sliding loads and limits rebound.',
  },
  feltBrake: {
    ...structure('Felt landing pad', 150, 16, '#a99cbd', 1.15, 0),
    detail: 'Soft felt landing surface with zero fixture restitution and high friction to settle moving cargo.',
  },
} as const;
