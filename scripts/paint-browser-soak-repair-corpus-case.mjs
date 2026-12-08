// Serialized directly into the browser by Playwright; no external fixtures or simulated replies.
export async function runRepairCorpusCase({ id, width, height }) {
  const reference = new Uint8ClampedArray(width * height * 4);
  const coverage = new Uint8ClampedArray(reference.length);
  const mask = new Uint8Array(width * height);
  let selected = 0;
  let before = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const v = y / (height - 1);
      const i = (y * width + x) * 4;
      reference[i] = 35 + 150 * u;
      reference[i + 1] = 40 + 135 * v;
      reference[i + 2] = 50 + 40 * (u + v);
      reference[i + 3] = id === 'translucent-disjoint' ? 64 + 160 * u : 255;
      const hole =
        id === 'large-gradient'
          ? x >= 212 && x < 812 && y >= 262 && y < 762
          : id === 'edge-gradient'
            ? ((x - 25) / 125) ** 2 + ((y - 240) / 110) ** 2 <= 1
            : ((x - 145) / 65) ** 2 + ((y - 100) / 45) ** 2 <= 1 ||
              ((x - 375) / 60) ** 2 + ((y - 160) / 40) ** 2 <= 1;
      if (hole) {
        coverage[i + 3] = 255;
        mask[i / 4] = 1;
        selected++;
        before += 255 - reference[i] + reference[i + 1] + 255 - reference[i + 2] + 255 - reference[i + 3];
      }
    }
  }
  const pixels = reference.slice();
  for (let p = 0; p < mask.length; p++) if (mask[p]) pixels.set([255, 0, 255, 255], p * 4);
  const worker = new Worker('/paint/inpaint-worker.js', { type: 'module' });
  let detached;
  let timer;
  const start = performance.now();
  let result;
  try {
    result = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Repair corpus worker timed out')), 20000);
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else resolve(data.result);
      };
      worker.onerror = (event) => reject(new Error(event.message || 'Repair corpus worker failed'));
      worker.onmessageerror = () => reject(new Error('Invalid repair corpus worker message'));
      worker.postMessage(
        { w: width, h: height, pixels, coverage, texture: false, blend: 'auto' },
        [pixels.buffer, coverage.buffer],
      );
      detached = [pixels.byteLength, coverage.byteLength];
    });
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
  const durationMs = performance.now() - start;
  if (!(result instanceof Uint8ClampedArray) || result.length !== reference.length)
    throw new Error('Unexpected repair corpus result size or type');
  let after = 0;
  let outside = 0;
  let alphaError = 0;
  for (let p = 0; p < mask.length; p++) {
    const i = p * 4;
    for (let k = 0; k < 4; k++) {
      const difference = Math.abs(reference[i + k] - result[i + k]);
      if (mask[p]) after += difference;
      else if (difference) outside++;
    }
    if (mask[p]) alphaError += Math.abs(reference[i + 3] - result[i + 3]);
  }
  return {
    id,
    width,
    height,
    selected,
    outside,
    beforeMae: before / (selected * 4),
    afterMae: after / (selected * 4),
    alphaMae: alphaError / selected,
    detached,
    durationMs,
    outputBytes: result.byteLength,
  };
}
