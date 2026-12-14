// Keep raw chronological samples separate from the existing render/readback summary.
const round = (value: number) => Math.round(value * 100) / 100;

export function renderSampleStats(samples: readonly number[]) {
  if (!samples.length || samples.some((value) => !Number.isFinite(value) || value < 0))
    throw new Error('Invalid render samples');
  const sorted = [...samples].sort((a, b) => a - b);
  return {
    medianMs: round(sorted[Math.floor(sorted.length / 2)]!),
    p95Ms: round(sorted[Math.floor(sorted.length * 0.95)]!),
    maxMs: round(sorted.at(-1)!),
    samplesMs: [...samples],
  };
}

export function frameCadenceStats(intervals: readonly number[]) {
  const stats = renderSampleStats(intervals);
  const duration = intervals.reduce((sum, value) => sum + value, 0);
  if (intervals.some((value) => value === 0)) throw new Error('Invalid frame cadence');
  return { ...stats, meanFps: round((1000 * intervals.length) / duration) };
}
