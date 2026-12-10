// G07 belt runners: rotating sources and receivers on a belt axle.
export type RunnerProfile =
  | { mode: 'runner' }
  | { mode: 'bump'; charge: number; impulse: number }
  | { mode: 'treadmill'; grip: number }
  | { mode: 'windmill'; torque: number; top: number }
  | { mode: 'crank' }
  | { mode: 'generator'; threshold: number; load: number }
  | { mode: 'fan'; full: number; range: number; strength: number; cone: number };

const within = (value: number, min: number, max: number) => Number.isFinite(value) && value >= min && value <= max;

export function runnerProfileError(profile: RunnerProfile): string | undefined {
  switch (profile.mode) {
    case 'bump':
      return Number.isInteger(profile.charge) && within(profile.charge, 30, 600) && within(profile.impulse, 0.05, 20)
        ? undefined
        : 'runner bump';
    case 'treadmill':
      return within(profile.grip, 1, 80) ? undefined : 'runner grip';
    case 'windmill':
      return within(profile.torque, 0.01, 2) && within(profile.top, 0.5, 12) ? undefined : 'runner windmill torque';
    case 'generator':
      return within(profile.threshold, 0.2, 20) && within(profile.load, 0, 20) ? undefined : 'runner generator';
    case 'fan':
      return within(profile.full, 0.5, 20) &&
        within(profile.range, 1, 10) &&
        within(profile.strength, 1, 120) &&
        within(profile.cone, -1, 0.99)
        ? undefined
        : 'runner fan';
    default:
      return undefined;
  }
}
