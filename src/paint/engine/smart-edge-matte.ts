type Pixels = Uint8ClampedArray;

// Estimate the foreground opacity of pixels between the recognized core and
// the repaired background. Move a decontaminated edge, never its old matte.
function contrast(pixels: Pixels, background: Pixels, i: number) {
  return Math.max(
    Math.abs(pixels[i] - background[i]),
    Math.abs(pixels[i + 1] - background[i + 1]),
    Math.abs(pixels[i + 2] - background[i + 2]),
  );
}

function strongestCore(pixels: Pixels, background: Pixels, nearest: Int32Array, seed: number, w: number, h: number) {
  let best = seed;
  let strength = contrast(pixels, background, seed * 4);
  const x = seed % w;
  const y = Math.floor(seed / w);
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const j = ny * w + nx;
      if (nearest[j] !== j) continue;
      const value = contrast(pixels, background, j * 4);
      if (value > strength) {
        best = j;
        strength = value;
      }
    }
  }
  return best * 4;
}

function fringeAlpha(pixels: Pixels, background: Pixels, i: number, reference: number) {
  let dot = 0;
  let norm = 0;
  for (let c = 0; c < 3; c++) {
    const f = pixels[reference + c] - background[i + c];
    dot += (pixels[i + c] - background[i + c]) * f;
    norm += f * f;
  }
  if (norm < 144) return 0;
  const a = Math.max(0, Math.min(1, dot / norm));
  let error = 0;
  for (let c = 0; c < 3; c++) {
    const expected = background[i + c] + a * (pixels[reference + c] - background[i + c]);
    error = Math.max(error, Math.abs(pixels[i + c] - expected));
  }
  return a >= 0.025 && error <= Math.max(10, Math.sqrt(norm) * 0.12) ? a : 0;
}

export function separateSmartEdges(pixels: Pixels, repaired: Pixels, nearest: Int32Array, w: number, h: number) {
  const object = new Uint8ClampedArray(pixels.length);
  const background = new Uint8ClampedArray(pixels);
  const references = new Int32Array(nearest.length).fill(-1);
  let count = 0;
  for (let p = 0; p < nearest.length; p++) {
    const seed = nearest[p];
    if (seed < 0) continue;
    const i = p * 4;
    // Remove the complete support, including faint edge remnants, in one pass.
    for (let c = 0; c < 4; c++) background[i + c] = repaired[i + c];
    if (!pixels[i + 3]) continue;
    const core = seed === p;
    let alpha = core ? 1 : 0;
    let reference = i;
    if (pixels[i + 3] === 255 && repaired[i + 3] >= 250) {
      if (contrast(pixels, repaired, i) <= (core ? 9 : 4)) continue;
      const interior =
        core &&
        p % w > 0 &&
        p % w < w - 1 &&
        p >= w &&
        p < nearest.length - w &&
        nearest[p - 1] === p - 1 &&
        nearest[p + 1] === p + 1 &&
        nearest[p - w] === p - w &&
        nearest[p + w] === p + w;
      if (!interior) {
        if (references[seed] < 0) references[seed] = strongestCore(pixels, repaired, nearest, seed, w, h);
        reference = references[seed];
        const edge = fringeAlpha(pixels, repaired, i, reference);
        if (!core || edge > 0) alpha = edge;
      }
    } else if (!core && pixels[i + 3] > repaired[i + 3]) {
      alpha = 1;
    }
    if (!alpha) continue;
    for (let c = 0; c < 3; c++) {
      object[i + c] =
        alpha < 1 && pixels[i + 3] === 255 && repaired[i + 3] >= 250
          ? (pixels[i + c] - (1 - alpha) * repaired[i + c]) / alpha
          : pixels[i + c];
    }
    object[i + 3] = Math.round(pixels[i + 3] * alpha);
    count++;
  }
  return { object, background, count };
}
