import { PARTS } from './machine-catalog.ts';
import { LAUNCH_ANGLE, LAUNCH_SPEED } from './machine-launcher-profile.ts';
import { launcherCopy } from '../kinetic/launcher-copy.ts';

type Kind = keyof typeof PARTS;
export type LaunchParameter = Readonly<{
  key: 'launchSpeed' | 'launchAngle';
  kind: 'number';
  label: string;
  unit: 'px/s' | 'deg';
  min: number;
  max: number;
  defaultValue: number;
}>;
const cache = new Map<Kind, readonly LaunchParameter[] | undefined>();

/** G02 inspector settings of a launcher: muzzle speed and elevation. */
export function launchParameters(kind: Kind): readonly LaunchParameter[] | undefined {
  if (cache.has(kind)) return cache.get(kind);
  const profile = PARTS[kind].launcher;
  const found = profile
    ? Object.freeze([
        Object.freeze({
          key: 'launchSpeed',
          kind: 'number',
          label: launcherCopy('en').launchSpeed,
          unit: 'px/s',
          ...LAUNCH_SPEED,
          defaultValue: profile.speed,
        } as const),
        Object.freeze({
          key: 'launchAngle',
          kind: 'number',
          label: launcherCopy('en').launchAngle,
          unit: 'deg',
          ...LAUNCH_ANGLE,
          defaultValue: profile.angle,
        } as const),
      ])
    : undefined;
  cache.set(kind, found);
  return found;
}
