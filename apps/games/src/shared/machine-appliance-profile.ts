// G08 household electrics. A socket is a push-toggled switch, a strip passes
// power on, and each appliance runs only while its wire carries HIGH.
export type ApplianceProfile =
  | { mode: 'socket'; push: number }
  | { mode: 'strip' }
  | { mode: 'lamp'; glow: number }
  | { mode: 'toaster'; delay: number; impulse: number }
  | { mode: 'vacuum'; range: number; strength: number; cone: number }
  | { mode: 'mixer' }
  | { mode: 'motor' };

const within = (value: number, min: number, max: number) => Number.isFinite(value) && value >= min && value <= max;

export function applianceProfileError(profile: ApplianceProfile): string | undefined {
  switch (profile.mode) {
    case 'socket':
      return within(profile.push, 0.2, 10) ? undefined : 'socket push speed';
    case 'lamp':
      return within(profile.glow, 20, 400) ? undefined : 'lamp glow';
    case 'toaster':
      if (!Number.isInteger(profile.delay) || !within(profile.delay, 1, 600)) return 'toaster delay';
      return within(profile.impulse, 0.05, 20) ? undefined : 'toaster impulse';
    case 'vacuum':
      if (!within(profile.range, 1, 10) || !within(profile.strength, 1, 120)) return 'vacuum reach';
      return within(profile.cone, -1, 0.99) ? undefined : 'vacuum cone';
    default:
      return undefined;
  }
}
