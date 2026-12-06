type Pixels = Uint8ClampedArray;
type RepairPorts = {
  uniformRepair(rgba: Pixels, coverage: Pixels): Pixels | null;
  fillHarmonic(w: number, h: number, known: Uint8Array, values: Float32Array): void;
  textureRepair?(
    w: number,
    h: number,
    rgba: Pixels,
    coverage: Pixels,
    known: Uint8Array,
    values: Float32Array,
    blend: string,
  ): Pixels | null;
};

// Multiscale harmonic repair in premultiplied RGBA, with an optional donor search.
export function solveInpaint(w: number, h: number, rgba: Pixels, coverage: Pixels, ports: RepairPorts, blend = 'auto') {
  const n = w * h;
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    n > 1048576 ||
    rgba.length !== n * 4 ||
    coverage.length !== n * 4
  )
    throw new Error('Invalid repair region.');
  const uniform = ports.uniformRepair(rgba, coverage);
  if (uniform) return uniform;
  const known = new Uint8Array(n);
  const values = new Float32Array(n * 4);
  let count = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (coverage[i + 3]) continue;
    known[p] = 1;
    count++;
    const a = rgba[i + 3] / 255;
    for (let k = 0; k < 3; k++) values[i + k] = rgba[i + k] * a;
    values[i + 3] = rgba[i + 3];
  }
  if (!count) throw new Error('Keep some unselected surrounding pixels on this layer to repair from.');
  if (count === n) return new Uint8ClampedArray(rgba);
  const repair = ports.textureRepair?.(w, h, rgba, coverage, known, values, blend);
  if (repair) return repair;
  ports.fillHarmonic(w, h, known, values);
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
