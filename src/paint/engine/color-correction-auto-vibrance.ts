import { preservesSampledBoundaries } from './color-correction-auto-boundaries.js';
import { autoLimits } from './color-correction-auto-limits.js';
import type { CorrectionValues } from './color-correction-schema.js';

export function autoVibrance(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  values: CorrectionValues,
) {
  const vibrance = autoLimits.vibrance[1];
  return preservesSampledBoundaries(source, mask, values, { ...values, vibrance }) ? vibrance : 0;
}
