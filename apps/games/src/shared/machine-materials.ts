import type { FixtureBox } from './machine-compound-geometry.ts';
import type { StatefulSignal } from './machine-stateful-kinds.ts';
import type { BuoyancyProfile } from './machine-balloon-profile.ts';
import type { PneumaticProfile } from './machine-pneumatic-profile.ts';
import type { W03Fields } from './machine-w03-fields.ts';
import type { DeviceFields } from './machine-device-fields.ts';

export type PartSpec = W03Fields &
  DeviceFields & {
    w: number;
    h: number;
    fixed: boolean;
    color: string;
    round: boolean;
    name: string;
    category: 'Payload' | 'Structure' | 'Power';
    fixtures?: readonly FixtureBox[];
    massOffsetX?: number;
    oneWay?: boolean;
    compliant?: { frequency: number; damping: number; travel: number };
    density?: number;
    friction?: number;
    restitution?: number;
    motor?: number;
    sphere?: boolean;
    belt?: number;
    field?: 'magnet' | 'fan';
    buoyancy?: BuoyancyProfile;
    pneumatic?: PneumaticProfile;
    pivot?: boolean;
    releaseLatch?: boolean;
    pivotOffset?: number;
    pivotLimit?: number;
    pivotTravel?: { min: number; max: number };
    ratchet?: number;
    reciprocating?: boolean;
    slide?: { travel: number; speed?: number; force?: number };
    winch?: { speed: number; force: number; minimum: number; payout?: number };
    hoistRatio?: number;
    ropeSlack?: number;
    springPreload?: number;
    spring?: { frequency: number; damping: number };
    transmission?: 'gear' | 'belt';
    drive?: number;
    driveTorque?: number;
    clutch?: boolean;
    clutchTorque?: number;
    rack?: boolean;
    weldMount?: boolean;
    detail?: string;
    stretch?: 'w' | 'h'; // G13 opt-in for a non-plain part
    rockAngle?: number;
    sensorMode?: 'momentary' | 'limit' | 'pressure';
    sensorMass?: number;
    timerTicks?: number;
    countTarget?: number;
    signal?:
      | 'sensor'
      | 'manual'
      | 'button'
      | 'register'
      | 'setReset'
      | 'timer'
      | 'actuator'
      | 'and'
      | 'or'
      | 'not'
      | 'xor'
      | 'nand'
      | 'nor'
      | StatefulSignal;
  };

export function payload(
  name: string,
  w: number,
  h: number,
  color: string,
  sphere = false,
  density = 1,
  restitution = 0.18,
): PartSpec {
  return { name, w, h, color, round: sphere, sphere, fixed: false, category: 'Payload', density, restitution };
}

export function structure(
  name: string,
  w: number,
  h: number,
  color: string,
  friction = 0.45,
  restitution = 0.18,
  round = false,
): PartSpec {
  return { name, w, h, color, round, fixed: true, category: 'Structure', friction, restitution };
}

export function motor(name: string, w: number, h: number, color: string, speed: number, round = true): PartSpec {
  return { name, w, h, color, round, fixed: true, category: 'Power', motor: speed, friction: 0.85 };
}
