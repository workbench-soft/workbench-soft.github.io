import type { PneumaticProfile } from '../../shared/machine-pneumatic-profile.ts';

export function PneumaticIcon({ profile }: { profile: PneumaticProfile }) {
  if (profile.role === 'source')
    return (
      <>
        <circle cx="50" cy="30" r="11" stroke="#182b40" fill="none" stroke-width="2" />
        <path d="M50 30l6-6" stroke="#182b40" stroke-width="2" />
      </>
    );
  return (
    <path
      d={profile.role === 'valve' ? 'M36 24l28 16V24L36 40Z' : 'M43 20v24m0-12h22l-6-5m6 5-6 5'}
      stroke="#182b40"
      stroke-width="3"
      fill="none"
    />
  );
}
