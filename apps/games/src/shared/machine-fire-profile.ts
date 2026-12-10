/**
 * G01 fire and blast behaviour of a catalogue part. Ticks are fixed 60 Hz
 * steps, distances are blueprint pixels and impulses are Planck N s.
 */
export type FireProfile =
  /** Lit from the start and burns for the whole run. */
  | { role: 'candle' }
  /** Lights on a strike harder than `strike`, then burns out after `burnTicks`. */
  | { role: 'match'; strike: number; burnTicks: number }
  /** Lights by touch, burns along its length for `burnTicks`, then lights what touches it. */
  | { role: 'fuse'; burnTicks: number }
  /** A strike harder than `strike` throws a spark that lights fire parts within `radius`. */
  | { role: 'flint'; strike: number; radius: number }
  /** Burns `burnTicks`, pushing along its own axis with `thrust` newtons. */
  | { role: 'rocket'; thrust: number; burnTicks: number }
  /**
   * Explodes `fuseTicks` after it lights, at once on a HIGH signal when it
   * is wired, or on a hit harder than `shock` (nitro).
   */
  | { role: 'charge'; fuseTicks: number; radius: number; impulse: number; shock?: number };

export type FireRole = FireProfile['role'];

const int = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max;
const real = (value: number, min: number, max: number) => Number.isFinite(value) && value >= min && value <= max;

export function fireProfileError(profile: FireProfile): string | undefined {
  switch (profile.role) {
    case 'candle':
      return undefined;
    case 'match':
      return real(profile.strike, 0.2, 20) && int(profile.burnTicks, 30, 1200) ? undefined : 'fire match';
    case 'fuse':
      return int(profile.burnTicks, 20, 1200) ? undefined : 'fire fuse';
    case 'flint':
      return real(profile.strike, 0.2, 20) && real(profile.radius, 10, 160) ? undefined : 'fire flint';
    case 'rocket':
      return real(profile.thrust, 1, 400) && int(profile.burnTicks, 10, 600) ? undefined : 'fire rocket';
    case 'charge':
      return int(profile.fuseTicks, 0, 600) &&
        real(profile.radius, 20, 400) &&
        real(profile.impulse, 1, 200) &&
        (profile.shock === undefined || real(profile.shock, 0.5, 50))
        ? undefined
        : 'fire charge';
  }
}

/** Parts a flame or blast can light: every fire part except the spark-only flint. */
export const flammable = (profile: FireProfile | undefined) => !!profile && profile.role !== 'flint';
