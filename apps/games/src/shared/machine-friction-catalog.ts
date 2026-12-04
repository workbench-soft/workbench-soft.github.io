import { structure, type PartSpec } from './machine-materials.ts';

function clutch(name: string, color: string, clutchTorque: number): PartSpec {
  return {
    ...structure(name, 64, 64, color, 0.9, 0.18, true),
    category: 'Power',
    transmission: 'belt',
    signal: 'actuator',
    clutch: true,
    clutchTorque,
    detail:
      `HIGH engages up to ${clutchTorque} N m per belt at the clutch shaft. ` +
      'Excess load slips. LOW or a disconnected input releases the belts so loads coast freely.',
  };
}

export const FRICTION_CLUTCHES = {
  lightFrictionClutch: clutch('Light friction clutch', '#c8b5df', 4),
  heavyFrictionClutch: clutch('Heavy friction clutch', '#a592cf', 24),
} as const;
