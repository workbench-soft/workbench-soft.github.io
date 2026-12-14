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

export function correctionNumber(value: unknown, low: number, high: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
    throw new RangeError('Invalid correction value.');
  return value;
}

export function correctionBasics(value: unknown, version: 1 | 2) {
  const keys = ['version', 'strength', 'values'];
  if (version === 2) keys.push('advanced');
  if (!correctionFields(value, keys) || value.version !== version || !correctionFields(value.values, correctionKeys))
    throw new TypeError('Invalid correction fields.');
  const values = {} as CorrectionValues;
  for (const key of correctionKeys) values[key] = correctionNumber(value.values[key], ...correctionRange(key));
  return { strength: correctionNumber(value.strength, 0, version * 100), values };
}
export function validateCorrection(value: unknown): CorrectionSettings {
  return { version: 1, ...correctionBasics(value, 1) };
}
export function isNeutralCorrection(settings: CorrectionSettings) {
  return settings.strength === 0 || correctionKeys.every((key) => settings.values[key] === 0);
}
