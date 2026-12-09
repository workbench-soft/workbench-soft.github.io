import { autoLimits } from './color-correction-auto-limits.js';
import { visitCorrectionSample } from './color-correction-sample.js';
import type { CorrectionValues } from './color-correction-schema.js';
import { linearToSrgb8, srgbToLinear } from './color-correction-space.js';
import { correctLinearRgb } from './color-correction-tone.js';

function newBoundary(source: number, linear: number) {
  if (source > 0 && linear < srgbToLinear[1] && linearToSrgb8(linear) === 0) return 0;
  if (source < 255 && linear > srgbToLinear[254] && linearToSrgb8(linear) === 255) return 255;
  return undefined;
}

export function autoVibrance(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  values: CorrectionValues,
) {
  const vibrance = autoLimits.vibrance[1];
  const candidate = { ...values, vibrance };
  const rgb = new Float64Array(3);
  const baseline = new Float64Array(3);
  const read = (target: Float64Array, offset: number) => {
    for (let channel = 0; channel < 3; channel++) target[channel] = srgbToLinear[source[offset + channel]];
  };
  const safe = visitCorrectionSample(source, mask, (offset) => {
    read(rgb, offset);
    correctLinearRgb(rgb, candidate);
    let measuredBaseline = false;
    for (let channel = 0; channel < 3; channel++) {
      const boundary = newBoundary(source[offset + channel], rgb[channel]);
      if (boundary === undefined) continue;
      if (!measuredBaseline) {
        read(baseline, offset);
        correctLinearRgb(baseline, values);
        measuredBaseline = true;
      }
      if (linearToSrgb8(baseline[channel]) !== boundary) return false;
    }
  });
  return safe ? vibrance : 0;
}
