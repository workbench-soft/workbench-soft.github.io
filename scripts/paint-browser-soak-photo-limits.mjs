const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

// Steady growth over the session, without the first rounds that load each tool. Medians of 5
// rounds hide the jumps of about 65 MB between equal samples of the process memory.
function growth(values) {
  return middle(values.slice(-5)) - middle(values.slice(3, 8));
}

// Highest process memory of 3 sessions on the GitHub ubuntu-24.04 runner (1,012 MB) plus 15%.
// The growth limit is 2 of the jumps.
export const limits = {
  pssMB: 1170,
  pssGrowthMB: 130,
  heapMB: 10,
  heapGrowthMB: 1.5,
  nodeGrowth: 60,
  listenerGrowth: 60,
  frameP95Ms: 50,
  // The last third of the session against the first third.
  frameRatio: 2,
};

/** Lists each measured value over its limit. Process memory exists on Linux only. */
export function checkPhotoSession(summary) {
  const measured = {
    heapMB: Math.max(...summary.heapMB),
    heapGrowthMB: growth(summary.heapMB),
    nodeGrowth: growth(summary.nodes),
    listenerGrowth: growth(summary.listeners),
    frameP95Ms: summary.lastFrames.p95,
    // A frame under 4 ms is too short for a ratio.
    frameRatio: Math.max(4, summary.lastFrames.p95) / Math.max(4, summary.firstFrames.p95),
  };
  if (summary.pssMB.every((value) => value !== null)) {
    measured.pssMB = Math.max(...summary.pssMB);
    measured.pssGrowthMB = growth(summary.pssMB);
  }
  const misses = Object.entries(measured)
    .filter(([name, value]) => value > limits[name])
    .map(([name, value]) => name + ' ' + value.toFixed(2) + ' over ' + limits[name]);
  return { measured, misses };
}
