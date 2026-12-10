/**
 * G10 light parts (#1637). Sources emit rays, optics bend them, receivers
 * read them. `traceLight` follows the rays; physics and every view share it.
 */
export type LightProfile =
  | { mode: 'laser' }
  | { mode: 'torch'; cone: number; push: number }
  | { mode: 'sun' }
  | { mode: 'mirror' }
  | { mode: 'prism'; split: number }
  | { mode: 'lens'; focal: number; burnTicks: number }
  | { mode: 'sensor' }
  /** A lit G08 desk lamp: a cone from its shade. `lightOf` derives it from the appliance. */
  | { mode: 'lamp'; cone: number };

export const isLightSource = (profile: LightProfile | undefined): profile is LightProfile =>
  profile?.mode === 'laser' || profile?.mode === 'torch' || profile?.mode === 'sun' || profile?.mode === 'lamp';

const outside = (value: number, min: number, max: number) => !Number.isFinite(value) || value < min || value > max;

export function lightProfileError(profile: LightProfile): string | undefined {
  switch (profile.mode) {
    case 'torch':
      if (outside(profile.cone, 0.02, 0.8)) return 'torch cone';
      return outside(profile.push, 0.2, 10) ? 'torch push' : undefined;
    case 'prism':
      return outside(profile.split, 0.05, 1.2) ? 'prism split' : undefined;
    case 'lens':
      if (outside(profile.focal, 20, 600)) return 'lens focal';
      return !Number.isInteger(profile.burnTicks) || outside(profile.burnTicks, 1, 600) ? 'lens burn ticks' : undefined;
    default:
      return undefined;
  }
}
