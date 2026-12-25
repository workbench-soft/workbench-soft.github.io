import { payload, structure, type PartSpec } from './machine-materials.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import { applianceCopy } from '../kinetic/appliance-copy.ts';

const en = applianceCopy('en');
type Name = keyof typeof en.detail;

function device(kind: Name, w: number, h: number, color: string, appliance: ApplianceProfile): PartSpec {
  return { ...structure(en[kind], w, h, color, 0.6, 0.1), category: 'Power', appliance, detail: en.detail[kind] };
}

// A belt axle that an appliance drives while its wire carries HIGH.
function drive(kind: Name, diameter: number, color: string, speed: number, torque: number): PartSpec {
  return {
    ...structure(en[kind], diameter, diameter, color, 0.9, 0.12, true),
    category: 'Power',
    transmission: 'belt',
    drive: speed,
    driveTorque: torque,
    signal: 'actuator',
    appliance: { mode: kind === 'kitchenMixer' ? 'mixer' : 'motor' },
    detail: en.detail[kind],
  };
}

export const APPLIANCE_PARTS = {
  wallSocket: { ...device('wallSocket', 40, 56, '#ece4cf', { mode: 'socket', push: 1 }), signal: 'manual' },
  powerStrip: { ...device('powerStrip', 120, 20, '#e6e9ee', { mode: 'strip' }), signal: 'or' },
  deskLamp: {
    ...device('deskLamp', 44, 64, '#f2d27a', { mode: 'lamp', glow: 140, cone: 0.22, pull: 1.5 }),
    signal: 'actuator',
    ropeSlack: 40,
    mirror: true,
  },
  toaster: {
    ...device('toaster', 72, 48, '#c9ced6', { mode: 'toaster', delay: 60, impulse: 9 }),
    signal: 'actuator',
  },
  toastSlice: { ...payload(en.toastSlice, 28, 26, '#d9a35f', false, 0.4, 0.15), detail: en.detail.toastSlice },
  vacuumCleaner: {
    ...device('vacuumCleaner', 76, 40, '#d27f86', { mode: 'vacuum', range: 4.5, strength: 55, cone: 0.5 }),
    signal: 'actuator',
  },
  kitchenMixer: drive('kitchenMixer', 50, '#f0b8c4', -9, 6),
  electricMotor: drive('electricMotor', 60, '#8fa3bf', -3, 90),
} as const satisfies Record<string, PartSpec>;
