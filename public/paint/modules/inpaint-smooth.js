 // Multiscale harmonic diffusion of premultiplied colors.
export function repairSmooth(w, h, rgba, known, values) {
  const n = w * h;
  const levels = [{ w, h, known, values }];
  while (levels.at(-1).w > 1 || levels.at(-1).h > 1) {
    const fine = levels.at(-1);
    const cw = Math.ceil(fine.w / 2),
      ch = Math.ceil(fine.h / 2);
    const coarse = { w: cw, h: ch, known: new Uint8Array(cw * ch), values: new Float32Array(cw * ch * 4) };
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const p = y * cw + x;
        let samples = 0;
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 2; dx++) {
            const fx = x * 2 + dx,
              fy = y * 2 + dy;
            if (fx >= fine.w || fy >= fine.h) continue;
            const q = fy * fine.w + fx;
            if (!fine.known[q]) continue;
            samples++;
            for (let k = 0; k < 4; k++) coarse.values[p * 4 + k] += fine.values[q * 4 + k];
          }
        if (samples) {
          coarse.known[p] = 1;
          for (let k = 0; k < 4; k++) coarse.values[p * 4 + k] /= samples;
        }
      }
    levels.push(coarse);
  }
  for (let level = levels.length - 2; level >= 0; level--) {
    const fine = levels[level],
      coarse = levels[level + 1];
    const fw = fine.w,
      fh = fine.h,
      v = fine.values;
    const holes = [];
    for (let p = 0; p < fw * fh; p++) {
      if (fine.known[p]) continue;
      holes.push(p);
      const x = p % fw,
        y = Math.floor(p / fw);
      const q = Math.floor(y / 2) * coarse.w + Math.floor(x / 2);
      for (let k = 0; k < 4; k++) v[p * 4 + k] = coarse.values[q * 4 + k];
    }
    for (let pass = 0; pass < 32; pass++)
      for (let i = 0; i < holes.length; i++) {
        const p = holes[pass % 2 ? holes.length - 1 - i : i],
          x = p % fw;
        const left = x > 0,
          right = x + 1 < fw,
          up = p >= fw,
          down = p + fw < fw * fh;
        const weight = Number(left) + Number(right) + Number(up) + Number(down);
        for (let k = 0; k < 4; k++) {
          const j = p * 4 + k;
          v[j] =
            ((left ? v[j - 4] : 0) +
              (right ? v[j + 4] : 0) +
              (up ? v[j - fw * 4] : 0) +
              (down ? v[j + fw * 4] : 0)) /
            weight;
        }
      }
  }
  const result = new Uint8ClampedArray(rgba);
  for (let p = 0; p < n; p++) {
    if (known[p]) continue;
    const i = p * 4,
      a = values[i + 3];
    for (let k = 0; k < 3; k++) result[i + k] = a > 0 ? (values[i + k] * 255) / a : 0;
    result[i + 3] = a;
  }
  return result;
}
