// A single unambiguous decimal grammar for all precise editor inputs.
export function decimalNumber(value: string) {
  const text = value.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)) return NaN;
  return Number(text.replace(',', '.'));
}
