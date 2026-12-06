export const correctionKeys = [
  'exposure',
  'brightness',
  'contrast',
  'highlights',
  'shadows',
  'whites',
  'blacks',
  'temperature',
  'tint',
  'saturation',
  'vibrance',
] as const;
export type CorrectionKey = (typeof correctionKeys)[number];
export type CorrectionValues = Record<CorrectionKey, number>;
export type CorrectionSettings = { version: 1; strength: number; values: CorrectionValues };

export const neutralValues: Readonly<CorrectionValues> = Object.freeze({
  exposure: 0,
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  temperature: 0,
  tint: 0,
  saturation: 0,
  vibrance: 0,
});

export function defaultCorrection(): CorrectionSettings {
  return { version: 1, strength: 100, values: { ...neutralValues } };
}

export function correctionRange(key: CorrectionKey): readonly [number, number] {
  return key === 'exposure' ? [-5, 5] : [-100, 100];
}

export function plainCorrectionObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function correctionFields(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  return plainCorrectionObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

export function validateCorrection(value: unknown): CorrectionSettings {
  if (!plainCorrectionObject(value) || value.version !== 1 || !plainCorrectionObject(value.values)) {
    throw new TypeError('Unsupported color correction version or parameter structure.');
  }
  if (!correctionFields(value, ['version', 'strength', 'values'])) {
    throw new TypeError('Unknown color correction property.');
  }
  const strength = value.strength;
  if (typeof strength !== 'number' || !Number.isFinite(strength) || strength < 0 || strength > 100) {
    throw new RangeError('Color correction strength must be between 0 and 100.');
  }
  if (!correctionFields(value.values, correctionKeys)) {
    throw new TypeError('Color correction parameter list is incomplete or contains unknown keys.');
  }
  const values = {} as CorrectionValues;
  for (const key of correctionKeys) {
    const setting = value.values[key];
    const [low, high] = correctionRange(key);
    if (typeof setting !== 'number' || !Number.isFinite(setting) || setting < low || setting > high) {
      throw new RangeError('Color correction ' + key + ' must be finite and between ' + low + ' and ' + high + '.');
    }
    values[key] = setting;
  }
  return { version: 1, strength, values };
}

export function isNeutralCorrection(settings: CorrectionSettings) {
  return settings.strength === 0 || correctionKeys.every((key) => settings.values[key] === 0);
}
