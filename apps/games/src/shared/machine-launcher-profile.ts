/**
 * G02 launcher of a catalogue part. It fires one temporary projectile a run.
 * Speeds are px/s, angles are degrees above the barrel axis, recoil is N s.
 */
export type LauncherProfile = {
  /** `fire`: a flame at the touch-hole or a HIGH input. `rope`: a rope on the trigger goes taut. */
  trigger: 'fire' | 'rope';
  /** The catalogue kind of the projectile. */
  shot: 'steel' | 'marble';
  speed: number;
  angle: number;
  recoil: number;
};

export const LAUNCH_SPEED = { min: 100, max: 1200 } as const;
export const LAUNCH_ANGLE = { min: 0, max: 80 } as const;

const within = (value: number, range: { min: number; max: number }) =>
  Number.isFinite(value) && value >= range.min && value <= range.max;

export function launcherProfileError(profile: LauncherProfile): string | undefined {
  if (profile.trigger !== 'fire' && profile.trigger !== 'rope') return 'launcher trigger';
  if (profile.shot !== 'steel' && profile.shot !== 'marble') return 'launcher shot';
  if (!within(profile.speed, LAUNCH_SPEED)) return 'launcher speed';
  if (!within(profile.angle, LAUNCH_ANGLE)) return 'launcher angle';
  if (!within(profile.recoil, { min: 0, max: 20 })) return 'launcher recoil';
  return undefined;
}
