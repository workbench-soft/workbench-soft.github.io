import { v3Seed } from './machine-v3-id.ts';

/** `bridge`: one pit. `pair`: two pits for different parts. `choice`: two ramp niches, one tilts the wrong way. */
export const V3_VARIANTS = ['bridge', 'pair', 'choice'] as const;
export type V3Variant = (typeof V3_VARIANTS)[number];

// The product of these lists is V3_COUNT. Never edit, reorder or extend one:
// that moves published boards. New shapes need numbers after the last one.
const PAYLOADS = ['ball', 'steel', 'marble'] as const;
const DROPS = [90, 130, 170] as const;
const FLOORS = [480, 510, 540] as const;
const GAPS = [60, 120] as const;
const MIRRORED = [false, true] as const;

/** The choices a seed stands for: each seed is another combination, so no two boards are the same. */
export function v3Shape(id: number) {
  const seed = v3Seed(id);
  let rest = seed - 1;
  const pick = <T>(list: readonly T[]): T => {
    const item = list[rest % list.length]!;
    rest = Math.floor(rest / list.length);
    return item;
  };
  return {
    seed,
    variant: pick(V3_VARIANTS),
    mirrored: pick(MIRRORED),
    payload: pick(PAYLOADS),
    drop: pick(DROPS),
    floor: pick(FLOORS),
    gap: pick(GAPS),
  };
}
export type V3Shape = ReturnType<typeof v3Shape>;
