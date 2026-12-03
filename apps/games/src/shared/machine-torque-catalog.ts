import { structure, type PartSpec } from './machine-materials.ts';

function drive(name: string, color: string, transmission: 'gear' | 'belt', driveTorque: number): PartSpec {
  return {
    ...structure(name, 64, 64, color, 0.9, 0.18, true),
    category: 'Power',
    transmission,
    drive: 3,
    driveTorque,
    detail: 'Powered axle with a 3 rad/s target and bounded torque of ' + driveTorque + ' N m.',
  };
}

export const TORQUE_DRIVES = {
  gearTorqueLight: drive('Light motor gear', '#c7d9a1', 'gear', 8),
  gearTorqueHeavy: drive('High-torque motor gear', '#e4a76e', 'gear', 240),
  pulleyTorqueLight: drive('Light motor pulley', '#b4d3c2', 'belt', 8),
  pulleyTorqueHeavy: drive('High-torque motor pulley', '#a2bce8', 'belt', 240),
} as const;
