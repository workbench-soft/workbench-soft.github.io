export function parseRotationInput(value: string, locale: string) {
  if (value.length > 64) return;
  let input = value
    .trim()
    .replaceAll('−', '-')
    .replace(/[\u061c\u200e\u200f]/g, '');
  try {
    const format = new Intl.NumberFormat(locale, { useGrouping: false });
    const decimal = format.formatToParts(1.1).find((part) => part.type === 'decimal')?.value ?? '.';
    for (let digit = 0; digit <= 9; digit++) input = input.replaceAll(format.format(digit), String(digit));
    if (decimal !== '.') input = input.replace(decimal, '.');
  } catch {
    return;
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(input)) return;
  const requested = Number(input);
  if (!Number.isFinite(requested)) return;
  const degrees = Math.max(-360, Math.min(360, requested));
  return { degrees, angle: (degrees * Math.PI) / 180, clamped: requested !== degrees };
}
