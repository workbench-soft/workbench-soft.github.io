import type { DrawnPath } from './machine-drawn-path.ts';
import type { PartGroup } from './machine-part-group-types.ts';
import { validPartSettings } from './machine-part-settings.ts';
import { PARTS } from './machine-catalog.ts';
import { rememberRolePlacements } from './machine-role-placement.ts';
import { validSpatialPose, type Quat, type Space } from './machine-space.ts';

export { PARTS };

export type Kind = keyof typeof PARTS;
export type Part = {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  a: number;
  z?: number; // Depth in the spatial world only.
  q?: Quat; // Spatial orientation; it wins over `a` there.
  delayTicks?: number;
  switchOn?: boolean;
  driveSpeed?: number;
  driveTorque?: number;
  springFrequency?: number;
  springDamping?: number;
  slideSpeed?: number;
  slideForce?: number;
  slideTravel?: number;
  winchSpeed?: number;
  winchForce?: number;
  winchMinimum?: number;
  clutchTorque?: number;
  /** G13 length along the stretch axis, in px. */
  size?: number;
  /** G13 mirror of the shape in its own frame. */
  flip?: boolean;
  /** G02 muzzle speed of a launcher, in px/s. */
  launchSpeed?: number;
  /** G02 elevation above the barrel axis, in degrees. */
  launchAngle?: number;
  path?: DrawnPath; // Points of a drawn chute, in the spatial world only.
};
export type Body = Part & { vx: number; vy: number; spin: number };
export type Link = {
  id: string;
  from: string;
  to: string;
  length: number;
  targetPort?: 'set' | 'reset';
  type?: 'wire' | 'gear' | 'belt' | 'rope' | 'hoistLeft' | 'hoistRight' | 'rack' | 'weld' | 'hose';
};
export type Blueprint = { parts: Part[]; links: Link[]; groups?: PartGroup[]; space?: Space };
export const LIMIT = 240;
export const WORLD = 8192;
export const MAX_PART_ANGLE = 10000;
export const STEP = 1 / 60;

export function isPart(value: unknown): value is Part {
  if (!value || typeof value !== 'object') return false;
  const p = value as Part;
  return (
    typeof p.id === 'string' &&
    /^[a-zA-Z0-9-]{1,48}$/.test(p.id) &&
    typeof p.kind === 'string' &&
    Object.hasOwn(PARTS, p.kind) &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    Number.isFinite(p.a) &&
    Math.abs(p.x) <= WORLD &&
    Math.abs(p.y) <= WORLD &&
    Math.abs(p.a) <= MAX_PART_ANGLE &&
    validSpatialPose(p) &&
    validPartSettings(p)
  );
}

export function seed(): Blueprint {
  return {
    parts: [
      { id: 'ball-1', kind: 'ball', x: 220, y: 105, a: 0 },
      { id: 'ramp-1', kind: 'ramp', x: 274, y: 188, a: 0.3 },
      { id: 'ramp-2', kind: 'ramp', x: 433, y: 278, a: 0.3 },
      { id: 'paddle-1', kind: 'paddle', x: 565, y: 360, a: 0 },
      { id: 'beam-1', kind: 'beam', x: 697, y: 460, a: 0 },
      ...Array.from({ length: 4 }, (_, i): Part => ({
        id: 'domino-' + i,
        kind: 'domino',
        x: 650 + i * 29,
        y: 418,
        a: 0,
      })),
    ],
    links: [],
  };
}

export function bodies(blueprint: Blueprint): Body[] {
  const items = blueprint.parts.map((p) => ({ ...p, vx: 0, vy: 0, spin: 0 }));
  rememberRolePlacements(items, blueprint.parts);
  return items;
}
