export type ToneSample = { x: number; y: number; delta: [number, number, number]; weight: number };
type ToneAt = (x: number, y: number, channel: number) => number;

function fit(samples: readonly ToneSample[], reweight: (sample: ToneSample) => number): ToneAt | null {
  let total = 0;
  let mx = 0;
  let my = 0;
  const mean = [0, 0, 0];
  for (const sample of samples) {
    const w = sample.weight * reweight(sample);
    total += w;
    mx += sample.x * w;
    my += sample.y * w;
    for (let k = 0; k < 3; k++) mean[k] += sample.delta[k] * w;
  }
  if (total <= 0) return null;
  mx /= total;
  my /= total;
  for (let k = 0; k < 3; k++) mean[k] /= total;
  let xx = 0,
    yy = 0,
    xy = 0;
  const xc = [0, 0, 0];
  const yc = [0, 0, 0];
  for (const sample of samples) {
    const w = sample.weight * reweight(sample);
    const x = sample.x - mx;
    const y = sample.y - my;
    xx += x * x * w;
    yy += y * y * w;
    xy += x * y * w;
    for (let k = 0; k < 3; k++) {
      const delta = sample.delta[k] - mean[k];
      xc[k] += x * delta * w;
      yc[k] += y * delta * w;
    }
  }
  const determinant = xx * yy - xy * xy;
  const sx = [0, 0, 0];
  const sy = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    if (determinant > Math.max(1e-8, xx * yy * 1e-6)) {
      sx[k] = (yy * xc[k] - xy * yc[k]) / determinant;
      sy[k] = (xx * yc[k] - xy * xc[k]) / determinant;
    } else if (xx >= yy && xx > 1e-8) sx[k] = xc[k] / xx;
    else if (yy > 1e-8) sy[k] = yc[k] / yy;
  }
  return (x, y, k) => mean[k] + sx[k] * (x - mx) + sy[k] * (y - my);
}

// A jawline outside the brush can occupy a small arc of the sample ring.
// Only discard a separate band when the remaining tones form a clear majority.
function dominantBand(samples: readonly ToneSample[]): readonly ToneSample[] {
  if (samples.length < 12) return samples;
  const total = samples.reduce((sum, sample) => sum + sample.weight, 0);
  for (let k = 0; k < 3; k++) {
    let min = Infinity;
    let max = -Infinity;
    for (const sample of samples) {
      min = Math.min(min, sample.delta[k]);
      max = Math.max(max, sample.delta[k]);
    }
    if (max - min < 48) continue;
    const ordered = [...samples].sort((a, b) => a.delta[k] - b.delta[k]);
    let weight = 0;
    for (let i = 1; i < ordered.length; i++) {
      weight += ordered[i - 1].weight;
      const left = ordered[i - 1].delta[k];
      const right = ordered[i].delta[k];
      const gap = right - left;
      if (gap < 48) continue;
      if (weight >= total * 0.75 && gap > left - min) return ordered.slice(0, i);
      if (weight <= total * 0.25 && gap > max - right) return ordered.slice(i);
    }
  }
  return samples;
}

// Fit only the low-frequency difference between the source and destination
// rings. A second robust pass downweights wrinkles crossing the sample ring.
export function fitHealingTone(samples: readonly ToneSample[]): ToneAt | null {
  const band = dominantBand(samples);
  const initial = fit(band, () => 1);
  if (!initial) return null;
  return fit(band, (sample) => {
    let residual = 0;
    for (let k = 0; k < 3; k++) {
      residual = Math.max(residual, Math.abs(sample.delta[k] - initial(sample.x, sample.y, k)));
    }
    return residual <= 12 ? 1 : 12 / residual;
  });
}
