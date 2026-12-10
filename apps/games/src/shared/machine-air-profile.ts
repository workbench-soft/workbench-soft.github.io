/**
 * G09 air parts (#1637). Ranges are in metres like the fan field; `reach`
 * is in pixels above a flame; every time is in fixed ticks.
 */
export type AirJet = { range: number; strength: number; cone: number };
export type AirProfile =
  | ({ mode: 'bellows'; push: number; puffTicks: number } & AirJet)
  | { mode: 'hot'; lift: number; reach: number; warmTicks: number; coolTicks: number }
  | ({ mode: 'kettle'; reach: number; boilTicks: number } & AirJet);

/** Ticks a flow must stay on a burning candle or match before it goes out. */
export const BLOW_OUT_TICKS = 8;

const outside = (value: number, min: number, max: number) => !Number.isFinite(value) || value < min || value > max;
const ticks = (value: number) => !Number.isInteger(value) || outside(value, 1, 1200);

function jetError(jet: AirJet): string | undefined {
  if (outside(jet.range, 0.5, 12)) return 'air range';
  if (outside(jet.strength, 1, 400)) return 'air strength';
  return outside(jet.cone, 0, 0.99) ? 'air cone' : undefined;
}

export function airProfileError(profile: AirProfile): string | undefined {
  switch (profile.mode) {
    case 'bellows':
      if (outside(profile.push, 0.2, 10)) return 'bellows push';
      return ticks(profile.puffTicks) ? 'bellows puff ticks' : jetError(profile);
    case 'hot':
      if (outside(profile.lift, 0.1, 4)) return 'hot lift';
      if (outside(profile.reach, 10, 400)) return 'hot reach';
      return ticks(profile.warmTicks) || ticks(profile.coolTicks) ? 'hot ticks' : undefined;
    case 'kettle':
      if (outside(profile.reach, 10, 400)) return 'kettle reach';
      return ticks(profile.boilTicks) ? 'kettle boil ticks' : jetError(profile);
  }
}

/** Whether a flame at (fx, fy) heats a part at (x, y) of half width `half`; pixels, y down. */
export function heatsFrom(x: number, y: number, half: number, fx: number, fy: number, reach: number): boolean {
  const dy = fy - y;
  return dy > 0 && dy <= reach && Math.abs(fx - x) <= half;
}
