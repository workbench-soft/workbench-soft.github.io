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

export const neutralValues: Readonly<CorrectionValues> = Object.freeze(
  Object.fromEntries(correctionKeys.map((key) => [key, 0])) as CorrectionValues,
);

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
  return (
    plainCorrectionObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

export function validateCorrection(value: unknown): CorrectionSettings {
  if (!plainCorrectionObject(value) || value.version !== 1 || !plainCorrectionObject(value.values)) {
    throw new TypeError('Invalid correction version or structure.');
  }
  if (!correctionFields(value, ['version', 'strength', 'values'])) {
    throw new TypeError('Invalid correction fields.');
  }
  const strength = value.strength;
  if (typeof strength !== 'number' || !Number.isFinite(strength) || strength < 0 || strength > 100) {
    throw new RangeError('Invalid correction strength.');
  }
  if (!correctionFields(value.values, correctionKeys)) {
    throw new TypeError('Invalid correction fields.');
  }
  const values = {} as CorrectionValues;
  for (const key of correctionKeys) {
    const setting = value.values[key];
    const [low, high] = correctionRange(key);
    if (typeof setting !== 'number' || !Number.isFinite(setting) || setting < low || setting > high) {
      throw new RangeError('Invalid correction value: ' + key);
    }
    values[key] = setting;
  }
  return { version: 1, strength, values };
}

export function isNeutralCorrection(settings: CorrectionSettings) {
  return settings.strength === 0 || correctionKeys.every((key) => settings.values[key] === 0);
}
