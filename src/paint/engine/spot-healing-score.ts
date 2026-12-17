import type { DirtyRegion } from './dirty-region.js';
import type { RetouchPatch } from './retouch-footprint.js';

function component(data: Uint8ClampedArray, i: number, k: number) {
  return k === 3 ? data[i + 3] : (data[i + k] * data[i + 3]) / 255;
}

// A donor with another blemish in its interior can match the surrounding
// ring perfectly. Penalize unexplained extremes, rather than copy the defect.
export function spotDonorPenalty(patch: RetouchPatch, box: DirtyRegion, samples: readonly { index: number }[]) {
  const { data, width } = patch;
  const low = [255, 255, 255, 255];
  const high = [0, 0, 0, 0];
  for (const { index } of samples) {
    for (let k = 0; k < 4; k++) {
      const value = component(data, index, k);
      low[k] = Math.min(low[k], value);
      high[k] = Math.max(high[k], value);
    }
  }
  const step = Math.max(1, Math.floor(Math.min(box.w, box.h) / 16));
  return (dx: number, dy: number) => {
    let worst = 0;
    for (let y = box.y; y < box.y + box.h; y += step) {
      for (let x = box.x; x < box.x + box.w; x += step) {
        const i = ((y + dy) * width + x + dx) * 4;
        for (let k = 0; k < 4; k++) {
          const value = component(data, i, k);
          const outlier = Math.max(0, low[k] - value - 8, value - high[k] - 8);
          worst = Math.max(worst, outlier * outlier);
        }
      }
    }
    return worst * 0.15;
  };
}
