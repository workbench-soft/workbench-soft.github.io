import { structure, type PartSpec } from './machine-materials.ts';

export const CONTACT_SWITCHES = {
  pressureSwitch: {
    ...structure('Pressure switch · 2 kg', 120, 18, '#e2ba83', 0.6, 0),
    signal: 'sensor',
    sensorMode: 'pressure',
    sensorMass: 2,
    category: 'Power',
    detail: 'Solid pressure plate. High while touching dynamic bodies have a combined mass of at least 2 kg.',
  } as PartSpec,
  limitSwitch: {
    ...structure('Limit switch', 24, 56, '#a9d7bd', 0.45, 0),
    signal: 'sensor',
    sensorMode: 'limit',
    category: 'Power',
    detail: 'Solid switch. High while a moving physical body presses against it.',
  } as PartSpec,
} as const;
