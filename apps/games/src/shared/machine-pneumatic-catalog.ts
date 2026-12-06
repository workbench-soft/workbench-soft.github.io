import { payload, structure, type PartSpec } from './machine-materials.ts';

export const PNEUMATIC_PARTS = {
  airCompressor: {
    ...structure('Air compressor', 62, 54, '#76cbd9'),
    category: 'Power',
    pneumatic: { role: 'source', pressure: 120 },
    detail: 'Regulated 120 kPa air supply. Connect AIR OUT to a valve or cylinder with a hose.',
  } as PartSpec,
  strongCompressor: {
    ...structure('High-pressure compressor', 76, 60, '#62adca'),
    category: 'Power',
    pneumatic: { role: 'source', pressure: 240 },
    detail: 'Regulated 240 kPa supply doubles cylinder force. At most four outgoing hoses.',
  } as PartSpec,
  airValve: {
    ...structure('Venting air valve', 44, 42, '#9bcbae'),
    category: 'Power',
    signal: 'actuator',
    pneumatic: { role: 'valve' },
    detail: 'High opens AIR IN to AIR OUT. Low or no wire closes the supply and vents downstream pressure.',
  } as PartSpec,
  pneumaticPiston: {
    ...payload('Pneumatic piston', 32, 80, '#7fc5d5'),
    category: 'Power',
    slide: { travel: 150 },
    pneumatic: { role: 'cylinder', area: 0.001, speed: 100, returnForce: 24 },
    detail: 'Air pressure extends a 10 cm² piston along its right axis, up to 150 px. Vented air allows spring return.',
  } as PartSpec,
  pneumaticLift: {
    ...payload('Wide pneumatic piston', 32, 110, '#8cadd1'),
    category: 'Power',
    slide: { travel: 120 },
    pneumatic: { role: 'cylinder', area: 0.002, speed: 60, returnForce: 32 },
    detail: 'A 20 cm² piston with 120 px travel and twice the force. Rotate it upward to lift a load.',
  } as PartSpec,
} as const;
