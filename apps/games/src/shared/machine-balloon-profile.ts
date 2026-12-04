export type BuoyancyProfile = Readonly<{ lift: number; drag: number; maxForce: number }>;

// SI units: constant buoyant lift in N and linear air resistance in N/(m/s).
// The force belongs to the gas envelope, not the mass of an attached load.
export const BALLOON_PROFILE: BuoyancyProfile = { lift: 12, drag: 2, maxForce: 24 };

export function validBuoyancy(profile: BuoyancyProfile): boolean {
  return (
    !!profile &&
    Number.isFinite(profile.lift) &&
    profile.lift > 0 &&
    profile.lift <= 200 &&
    Number.isFinite(profile.drag) &&
    profile.drag > 0 &&
    profile.drag <= 50 &&
    Number.isFinite(profile.maxForce) &&
    profile.maxForce >= profile.lift &&
    profile.maxForce <= 500
  );
}

export function balloonForce(profile: BuoyancyProfile, vx: number, vy: number) {
  if (!validBuoyancy(profile) || !Number.isFinite(vx) || !Number.isFinite(vy)) return { x: 0, y: 0 };
  // Normalize before multiplying so even extreme finite velocity cannot overflow.
  const velocityScale = Math.max(1, Math.abs(vx), Math.abs(vy));
  const x = (-vx / velocityScale) * profile.drag;
  const y = -profile.lift / velocityScale - (vy / velocityScale) * profile.drag;
  const scale = Math.min(velocityScale, profile.maxForce / Math.max(Number.MIN_VALUE, Math.hypot(x, y)));
  return { x: x * scale, y: y * scale };
}
