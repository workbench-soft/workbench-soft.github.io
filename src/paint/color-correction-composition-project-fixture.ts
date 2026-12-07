import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import type { CorrectionStack } from './engine/color-correction-stack';

export function recipe(exposure: number) {
  const settings = defaultAdvancedCorrection();
  settings.values.exposure = exposure;
  return settings;
}

export function stack(): CorrectionStack {
  return {
    version: 3,
    records: [
      { id: '1'.repeat(32), enabled: true, recipe: recipe(1) },
      { id: '2'.repeat(32), enabled: false, recipe: recipe(-1) },
    ],
  };
}

export function base() {
  return {
    format: 'workbench-paint',
    version: 1,
    width: 2,
    height: 2,
    active: 0,
    layers: [{ png: 'data:image/png;base64,AAAA' }],
  };
}
