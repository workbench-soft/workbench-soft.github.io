import { autoLimits } from './color-correction-auto-limits.js';
import { visitCorrectionSample } from './color-correction-sample.js';
import type { CorrectionValues } from './color-correction-schema.js';
import { linearToSrgb8, srgbToLinear } from './color-correction-space.js';
import { correctLinearRgb } from './color-correction-tone.js';

function clipsHighlight(source: number, linear: number) {
  return source < 255 && linear > srgbToLinear[254] && linearToSrgb8(linear) === 255;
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
    if (
      !clipsHighlight(source[offset], rgb[0]) &&
      !clipsHighlight(source[offset + 1], rgb[1]) &&
      !clipsHighlight(source[offset + 2], rgb[2])
    )
      return;
    read(baseline, offset);
    correctLinearRgb(baseline, values);
    for (let channel = 0; channel < 3; channel++) {
      if (clipsHighlight(source[offset + channel], rgb[channel]) && linearToSrgb8(baseline[channel]) < 255)
        return false;
    }
  });
  return safe ? vibrance : 0;
}
