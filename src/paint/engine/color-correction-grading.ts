import { gradeZones } from './color-correction-advanced-types.js';
import type { AdvancedControls, GradeWheel } from './color-correction-advanced-types.js';
import { hslToRgb } from './color-correction-hsl-space.js';
import { clamp, luminance, smoothstep } from './color-correction-space.js';

function wheelOffset(wheel: GradeWheel) {
  const color = new Float64Array(3);
  hslToRgb(Float64Array.from([wheel.hue, 1, 0.5]), color);
  const gray = luminance(color[0], color[1], color[2]);
  for (let i = 0; i < 3; i++) color[i] = (color[i] - gray) * wheel.saturation * 0.0025 + wheel.luminance * 0.0025;
  return color;
}

export function compileColorGrading(advanced: AdvancedControls) {
  const wheels = gradeZones.map((zone) => advanced.grading[zone]);
  if (wheels.every((wheel) => !wheel.saturation && !wheel.luminance)) return undefined;
  const offsets = wheels.map(wheelOffset);
  const pivot = 0.5 + advanced.balance * 0.003;
  const width = 0.1 + advanced.blending * 0.0035;
  return (rgb: Float64Array) => {
    const light = clamp(luminance(rgb[0], rgb[1], rgb[2]), 0, 1);
    const shadow = 1 - smoothstep(pivot - width, pivot, light);
    const highlight = smoothstep(pivot, pivot + width, light);
    const middle = 1 - shadow - highlight;
    for (let i = 0; i < 3; i++)
      rgb[i] += offsets[0][i] * shadow + offsets[1][i] * middle + offsets[2][i] * highlight + offsets[3][i];
  };
}
