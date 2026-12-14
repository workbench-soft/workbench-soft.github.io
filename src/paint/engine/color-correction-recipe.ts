import { colorBands, curveChannels, gradeZones } from './color-correction-advanced-types.js';
import type {
  AdvancedControls,
  AdvancedCorrectionSettings,
  CorrectionRecipe,
  CurvePoint,
  HslAdjustment,
} from './color-correction-advanced-types.js';
import { validateAdvancedControls } from './color-correction-advanced-validation.js';
import { correctionBasics, defaultCorrection } from './color-correction-schema.js';
import type { CorrectionSettings } from './color-correction-schema.js';

function fields<K extends string, T>(keys: readonly K[], create: () => T): Record<K, T> {
  const result = {} as Record<K, T>;
  for (const key of keys) result[key] = create();
  return result;
}

const neutralHsl = (): HslAdjustment => ({ hue: 0, saturation: 0, luminance: 0 });
const identityCurve = (): CurvePoint[] => [
  { x: 0, y: 0 },
  { x: 1, y: 1 },
];

export function defaultAdvancedControls(): AdvancedControls {
  return {
    curves: fields(curveChannels, identityCurve),
    levels: { inputBlack: 0, inputWhite: 1, gamma: 1, outputBlack: 0, outputWhite: 1 },
    mixer: fields(colorBands, neutralHsl),
    grading: fields(gradeZones, neutralHsl),
    balance: 0,
    blending: 50,
  };
}

export function defaultAdvancedCorrection(): AdvancedCorrectionSettings {
  return { ...defaultCorrection(), version: 2, advanced: defaultAdvancedControls() };
}

export function basicCorrection(recipe: CorrectionRecipe): CorrectionSettings {
  return { version: 1, strength: Math.min(100, recipe.strength), values: recipe.values };
}

export function validateCorrectionRecipe(value: unknown): CorrectionRecipe {
  const input = value as Partial<AdvancedCorrectionSettings> | null;
  const version = input?.version === 2 ? 2 : 1;
  const basic = correctionBasics(value, version);
  return version === 2
    ? { version, ...basic, advanced: validateAdvancedControls(input?.advanced) }
    : { version, ...basic };
}

export function upgradeCorrection(value: unknown): AdvancedCorrectionSettings {
  const validated = validateCorrectionRecipe(value);
  return validated.version === 2 ? validated : { ...validated, version: 2, advanced: defaultAdvancedControls() };
}
