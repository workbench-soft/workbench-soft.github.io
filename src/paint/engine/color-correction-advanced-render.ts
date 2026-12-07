import type { AdvancedControls } from './color-correction-advanced-types.js';
import { compileTonalTools } from './color-correction-curves.js';
import { compileColorMixer } from './color-correction-mixer.js';
import { compileColorGrading } from './color-correction-grading.js';

export function compileAdvancedCorrection(advanced: AdvancedControls) {
  const tonal = compileTonalTools(advanced);
  const mixer = compileColorMixer(advanced.mixer);
  const grading = compileColorGrading(advanced);
  if (!tonal && !mixer && !grading) return undefined;
  return (rgb: Float64Array) => {
    tonal?.(rgb);
    mixer?.(rgb);
    grading?.(rgb);
  };
}
