export function requireAudio(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}

export function pcmMetrics(samples: Float32Array, rate: number, from = 0, to = samples.length / rate) {
  const start = Math.max(0, Math.floor(from * rate));
  const end = Math.min(samples.length, Math.floor(to * rate));
  let peak = 0;
  let energy = 0;
  let crossings = 0;
  let first = -1;
  let last = -1;
  for (let i = start; i < end; i++) {
    const value = samples[i];
    requireAudio(Number.isFinite(value), 'Rendered audio contains a nonfinite sample at ' + i);
    const amplitude = Math.abs(value);
    peak = Math.max(peak, amplitude);
    energy += value * value;
    if (amplitude > 0.000001) {
      if (first < 0) first = i;
      last = i;
    }
    if (i > start && samples[i - 1] * value < 0) crossings++;
  }
  return {
    samples: end - start,
    peak,
    rms: Math.sqrt(energy / Math.max(1, end - start)),
    zeroCrossings: crossings,
    firstAudibleSeconds: first < 0 ? null : first / rate,
    lastAudibleSeconds: last < 0 ? null : last / rate,
  };
}

export function schedulingMetrics(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const percentile = (p: number) => sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)];
  return {
    batches: values.length,
    p50MsPerFrame: percentile(0.5),
    p95MsPerFrame: percentile(0.95),
    maxMsPerFrame: sorted.at(-1),
  };
}

export function ratioWithin(actual: number, baseline: number, expected: number, label: string) {
  requireAudio(baseline > 0, label + ': reference must be audible');
  const ratio = actual / baseline;
  requireAudio(Math.abs(ratio - expected) < 0.015, label + ': unexpected measured ratio ' + ratio);
  return ratio;
}
