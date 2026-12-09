import { structure, type PartSpec } from './machine-materials.ts';
import { ROTATIONAL_STORAGE } from './machine-rotational-storage-catalog.ts';
import { TORQUE_DRIVES } from './machine-torque-catalog.ts';
import { FRICTION_CLUTCHES } from './machine-friction-catalog.ts';

function rotor(name: string, diameter: number, color: string, transmission: 'gear' | 'belt', drive?: number): PartSpec {
  return {
    ...structure(name, diameter, diameter, color, 0.9, 0.18, true),
    transmission,
    drive,
    category: 'Power',
    detail:
      drive === undefined
        ? 'Free axle. Connect to another compatible rotor to transmit rotation.'
        : 'Powered axle. Connect to compatible rotors to transfer torque.',
  };
}

export const TRANSMISSIONS = {
  ...TORQUE_DRIVES,
  ...FRICTION_CLUTCHES,
  beltClutch: {
    ...rotor('Signal-controlled belt clutch', 64, '#b7a4d9', 'belt'),
    signal: 'actuator',
    clutch: true,
    detail: 'Connect belts and a signal input. High engages the belts; low releases them so loads coast freely.',
  } as PartSpec,
  gearDrive: rotor('Motor gear', 64, '#e3b879', 'gear', 3),
  gearSmall: rotor('Small gear', 48, '#b5c5da', 'gear'),
  gearLarge: rotor('Large gear', 96, '#9eb9cf', 'gear'),
  pulleyDrive: rotor('Motor pulley', 64, '#83b7e4', 'belt', -3),
  pulleySmall: rotor('Small pulley', 48, '#a3c9bc', 'belt'),
  pulleyLarge: rotor('Large pulley', 96, '#b9a9df', 'belt'),
  gearPinion: rotor('Compact pinion (32 px)', 32, '#b8d5e7', 'gear'),
  gearGiant: rotor('Large reduction gear (128 px)', 128, '#b7a9ce', 'gear'),
  pulleyCompact: rotor('Compact pulley (32 px)', 32, '#90cdbd', 'belt'),
  pulleyGiant: rotor('Large reduction pulley (128 px)', 128, '#d0b29a', 'belt'),
  switchedGear: {
    ...rotor('Switched motor gear', 64, '#e8bc89', 'gear', 3),
    signal: 'actuator',
    detail: 'Transfers torque only while its electrical input is on.',
  } as PartSpec,
  switchedPulley: {
    ...rotor('Switched motor pulley', 64, '#8dcbe7', 'belt', -3),
    signal: 'actuator',
    detail: 'Drives a belt only while its electrical input is on.',
  } as PartSpec,
  ...ROTATIONAL_STORAGE,
} as const;
