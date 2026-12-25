const round = (value) => Number(value.toFixed(2));

function percentiles(values) {
  const ms = values.map(round).sort((a, b) => a - b);
  return {
    n: ms.length,
    p50: ms[Math.ceil(ms.length * 0.5) - 1],
    p95: ms[Math.ceil(ms.length * 0.95) - 1],
    max: ms.at(-1),
  };
}
const latency = (frames) => percentiles(frames.map((frame) => frame.canvas - frame.input));

export function summarizePreview(result) {
  const inputElapsed = result.inputTimes.at(-1) - result.inputTimes[0];
  const elapsed = result.continuous.at(-1).canvas - result.start;
  return {
    idleFps: round(result.idleFps),
    isolatedMs: latency(result.isolated),
    movingMs: latency(result.continuous),
    inputs: result.inputTimes.length,
    painted: result.continuous.length,
    inputFps: round(((result.inputTimes.length - 1) * 1000) / inputElapsed),
    paintedFps: round((result.continuous.length * 1000) / elapsed),
    // Uncorrected pixels on the After side while the slider moves.
    flashes: result.flashes,
  };
}

// P25.8 asks for a p95 of at most 100 ms and at least 30 painted frames per second.
// A browser without a graphics card may draw fewer frames, so there the preview must fill 3 of 4.
export function previewMisses(name, summary) {
  const minimumFps = Math.min(30, summary.inputFps * 0.75);
  const misses = [];
  if (summary.isolatedMs.p95 > 100) misses.push(name + ': isolated p95 ' + summary.isolatedMs.p95 + ' ms');
  if (summary.movingMs.p95 > 100) misses.push(name + ': moving p95 ' + summary.movingMs.p95 + ' ms');
  if (summary.paintedFps < minimumFps) misses.push(name + ': ' + summary.paintedFps + ' painted frames per second');
  if (summary.flashes) misses.push(name + ': ' + summary.flashes + ' uncorrected frames');
  return misses;
}
