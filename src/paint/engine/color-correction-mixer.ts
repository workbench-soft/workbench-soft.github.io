import { colorBands } from './color-correction-advanced-types.js';
import type { AdvancedControls } from './color-correction-advanced-types.js';
import { hslToRgb, rgbToHsl, wrapHue } from './color-correction-hsl-space.js';
import { clamp } from './color-correction-space.js';

// Neighboring named colors crossfade continuously, including magenta-to-red.
const centers = [0, 30, 60, 120, 180, 240, 275, 315, 360];

export function compileColorMixer(mixer: AdvancedControls['mixer']) {
  const controls = colorBands.map((band) => mixer[band]);
  if (controls.every((control) => !control.hue && !control.saturation && !control.luminance)) return undefined;
  const hsl = new Float64Array(3);
  return (rgb: Float64Array) => {
    rgbToHsl(rgb, hsl);
    if (hsl[1] <= 1e-12) return;
    const hue = hsl[0];
    let i = 0;
    while (i < 7 && hue >= centers[i + 1]) i++;
    const t = (hue - centers[i]) / (centers[i + 1] - centers[i]);
    const left = controls[i],
      right = controls[(i + 1) % controls.length];
    const shift = left.hue + (right.hue - left.hue) * t;
    const saturation = left.saturation + (right.saturation - left.saturation) * t;
    const lightness = left.luminance + (right.luminance - left.luminance) * t;
    if (!shift && !saturation && !lightness) return;
    hsl[0] = wrapHue(hue + shift);
    hsl[1] = clamp(hsl[1] * (1 + saturation / 100), 0, 1);
    hsl[2] += (lightness / 100) * (lightness > 0 ? 1 - hsl[2] : hsl[2]);
    hslToRgb(hsl, rgb);
  };
}
