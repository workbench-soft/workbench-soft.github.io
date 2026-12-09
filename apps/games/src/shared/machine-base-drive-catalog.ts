import { structure, type PartSpec } from './machine-materials.ts';

export const BASE_DRIVES = {
  conveyor: {
    ...structure('Conveyor belt', 190, 24, '#78c9e0', 1.1),
    belt: 4,
    category: 'Power',
    detail: 'Carries objects along its moving surface.',
  } as PartSpec,
  reverseBelt: {
    ...structure('Reverse conveyor', 190, 24, '#b9a6ef', 1.1),
    belt: -4,
    category: 'Power',
    detail: 'Carries objects in the opposite direction.',
  } as PartSpec,
  magnet: {
    ...structure('Electromagnet', 54, 54, '#e47b85', 0.5),
    field: 'magnet',
    category: 'Power',
    detail: 'Attracts steel bearings and iron weights from nearby.',
  } as PartSpec,
  fan: {
    ...structure('Air blower', 46, 78, '#8cddce'),
    field: 'fan',
    category: 'Power',
    detail: 'Pushes nearby moving objects forward with air.',
  } as PartSpec,
} as const;
