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

// Fit only the low-frequency difference between the source and destination
// rings. A second robust pass downweights wrinkles crossing the sample ring.
export function fitHealingTone(samples: readonly ToneSample[]): ToneAt | null {
  const initial = fit(samples, () => 1);
  if (!initial) return null;
  return fit(samples, (sample) => {
    let residual = 0;
    for (let k = 0; k < 3; k++) {
      residual = Math.max(residual, Math.abs(sample.delta[k] - initial(sample.x, sample.y, k)));
    }
    return residual <= 12 ? 1 : 12 / residual;
  });
}
