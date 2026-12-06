// Clamp the accumulated impulse, not each solver iteration's increment.
export function accumulatedFrictionImpulse(relativeSpeed: number, inverseInertia: number, limit: number, previous = 0) {
  if (![relativeSpeed, inverseInertia, limit, previous].every(Number.isFinite) || inverseInertia <= 0 || limit < 0)
    return 0;
  const cancel = -relativeSpeed / inverseInertia;
  if (!Number.isFinite(cancel)) return 0;
  return Math.max(-limit, Math.min(limit, previous + cancel));
}
