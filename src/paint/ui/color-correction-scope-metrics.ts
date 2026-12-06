export function scopePercentiles(histogram: Float64Array) {
  const total = histogram.reduce((sum, value) => sum + value, 0);
  if (!total) return [0, 0, 0];
  const quantile = (fraction: number) => {
    let cumulative = 0;
    for (let i = 0; i < histogram.length; i++) {
      cumulative += histogram[i];
      if (cumulative >= total * fraction) return i;
    }
    return histogram.length - 1;
  };
  return [quantile(0.05), quantile(0.5), quantile(0.95)];
}

export function scopeFraction(count: number, covered: number) {
  return covered > 0 ? count / covered : 0;
}
