export const round = (value) => Number(value.toFixed(2));

// Nearest-rank percentiles with the sample size beside them.
export function distribution(values) {
  const sorted = values.map(round).sort((a, b) => a - b);
  const rank = (share) => sorted[Math.max(0, Math.ceil(sorted.length * share) - 1)];
  return { n: sorted.length, median: rank(0.5), p95: rank(0.95), max: sorted.at(-1) };
}
