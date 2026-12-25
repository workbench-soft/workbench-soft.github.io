/** Runs in the page: decodes a picture, builds its reference mask and measures one Smart select click. */
export async function measureSelection({ image, mask, cutout, outline, method = 'ai' }) {
  const { largestObject, innermost, overlap } = window.paintReferenceMask;
  const decode = async (src) => {
    const element = new Image();
    element.src = src;
    await element.decode();
    return element;
  };
  const photo = await decode(image);
  const annotation = mask || cutout ? await decode(mask ?? cutout) : null;
  if (annotation && (photo.width !== annotation.width || photo.height !== annotation.height))
    throw new Error('Mask size mismatch');
  const scale = Math.min(1, 1024 / Math.max(photo.width, photo.height));
  const w = Math.round(photo.width * scale);
  const h = Math.round(photo.height * scale);
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(photo, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  if (annotation) ctx.drawImage(annotation, 0, 0, w, h);
  else {
    ctx.scale(scale, scale);
    ctx.fill(new Path2D(outline));
  }
  const expected = largestObject(ctx.getImageData(0, 0, w, h).data, Boolean(mask));
  const point = innermost(expected, w, h);
  const x = point % w;
  const y = Math.floor(point / w);
  const candidates = [];
  const worker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
  let timer;
  try {
    const reply = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Inference timed out')), 180000);
      worker.onerror = (event) => reject(new Error(event.message));
      worker.onmessage = ({ data }) => {
        for (const [i, score] of (data.scores ?? []).entries())
          candidates.push({ score, iou: overlap(expected, data.candidates, i * expected.length) });
        if (!data.phase) resolve(data);
      };
      worker.postMessage({ id: 1, key: 'picture', w, h, x, y, method, rgba });
    });
    return {
      error: reply.error ?? null,
      fallback: reply.fallback ?? false,
      prompt: reply.mask?.[point] ?? 0,
      maskSize: reply.mask?.length ?? 0,
      expectedSize: expected.length,
      iou: overlap(expected, reply.mask ?? []),
      candidates,
      x,
      y,
    };
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
}
