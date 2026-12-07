export function isMissionRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Walk the known canonical shape instead of traversing arbitrary imported data.
export function matchesMissionValue(value: unknown, expected: unknown): boolean {
  if (Array.isArray(expected))
    return (
      Array.isArray(value) &&
      value.length === expected.length &&
      expected.every((v, i) => matchesMissionValue(value[i], v))
    );
  if (isMissionRecord(expected))
    return (
      isMissionRecord(value) &&
      Object.keys(value).length === Object.keys(expected).length &&
      Object.entries(expected).every(([key, v]) => Object.hasOwn(value, key) && matchesMissionValue(value[key], v))
    );
  return value === expected;
}
