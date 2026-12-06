import { structure, type PartSpec } from './machine-materials.ts';

export const BUTTON_PARTS = {
  manualButton: {
    ...structure('Pulse button', 52, 44, '#edb0a0'),
    signal: 'button',
    category: 'Power',
    detail:
      'Press during Run or Pause to emit a six-tick pulse, then return LOW automatically. Pressing again restarts the pulse.',
  } as PartSpec,
} as const;
