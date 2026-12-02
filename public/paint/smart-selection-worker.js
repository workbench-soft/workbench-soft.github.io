// Point-prompted object segmentation. Images never leave this worker.
const modelId = 'Xenova/slimsam-77-uniform';
let runtime;
let cached;
let queue = Promise.resolve();
let latestRequest = 0;
let latestFrame;

function report(phase) {
  self.postMessage({ id: latestRequest, phase });
}

function bestObjectMask(data, scores, w, h, x, y) {
  const size = w * h;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= w || y >= h) return null;
  if (!size || data.length !== scores.length * size) return null;
  const point = y * w + x;
  let best = -1;
  for (let i = 0; i < scores.length; i++) {
    if (!Number.isFinite(scores[i]) || !data[i * size + point]) continue;
    if (best < 0 || scores[i] > scores[best]) best = i;
  }
  if (best < 0) return null;
  const mask = new Uint8Array(size);
  for (let i = 0; i < size; i++) mask[i] = data[best * size + i] ? 255 : 0;
  return mask;
}

async function loadRuntime() {
  if (!runtime) {
    report('loading');
    runtime = (async () => {
      const { env, SamModel, AutoProcessor, RawImage, Tensor } = await import(
        'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1'
      );
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      const [model, processor] = await Promise.all([
        SamModel.from_pretrained(modelId, { device: 'wasm', dtype: 'q8' }),
        AutoProcessor.from_pretrained(modelId),
      ]);
      return { model, processor, RawImage, Tensor };
    })().catch((error) => {
      runtime = undefined;
      throw error;
    });
  }
  return runtime;
}

async function segment({ id, key, rgba, w, h, x, y }) {
  const { model, processor, RawImage, Tensor } = await loadRuntime();
  if (cached?.key !== key) {
    if (!rgba || rgba.length !== w * h * 4) throw new Error('Image data unavailable. Please retry.');
    report('encoding');
    // Composite transparent pixels over neutral gray for the RGB encoder.
    const rgb = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const a = rgba[i * 4 + 3] / 255;
      for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(rgba[i * 4 + c] * a + 127 * (1 - a));
    }
    const inputs = await processor(new RawImage(rgb, w, h, 3));
    const embeddings = await model.get_image_embeddings(inputs);
    if (cached) for (const tensor of Object.values(cached.embeddings)) tensor.dispose?.();
    cached = { key, embeddings, original: inputs.original_sizes, reshaped: inputs.reshaped_input_sizes };
    inputs.pixel_values.dispose?.();
  }
  if (id !== latestRequest) return;
  report('decoding');
  const [rh, rw] = cached.reshaped[0];
  const input_points = new Tensor('float32', [(x * rw) / w, (y * rh) / h], [1, 1, 1, 2]);
  const input_labels = new Tensor('int64', [1n], [1, 1, 1]);
  let outputs;
  let masks;
  try {
    outputs = await model({ ...cached.embeddings, input_points, input_labels });
    if (id !== latestRequest) return;
    [masks] = await processor.post_process_masks(outputs.pred_masks, cached.original, cached.reshaped);
    const mask = bestObjectMask(masks.data, outputs.iou_scores.data, w, h, x, y);
    if (!mask) throw new Error('No object found at that point. Try clicking inside the object.');
    if (id === latestRequest) self.postMessage({ id, w, h, mask }, [mask.buffer]);
  } finally {
    input_points.dispose?.();
    input_labels.dispose?.();
    masks?.dispose?.();
    outputs?.pred_masks.dispose?.();
    outputs?.iou_scores.dispose?.();
  }
}

self.onmessage = ({ data }) => {
  latestRequest = data.id;
  if (data.rgba) latestFrame = { key: data.key, rgba: data.rgba };
  const prompt = { id: data.id, key: data.key, w: data.w, h: data.h, x: data.x, y: data.y };
  queue = queue
    .then(() => {
      if (prompt.id === latestRequest) {
        return segment({ ...prompt, rgba: latestFrame?.key === prompt.key ? latestFrame.rgba : undefined });
      }
    })
    .catch((error) => {
      if (prompt.id === latestRequest) self.postMessage({ id: prompt.id, error: String(error?.message || error) });
    });
};
