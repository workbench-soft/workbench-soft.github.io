// Point-prompted object segmentation. Images never leave this worker.
import { bestObjectMask } from './smart-mask-ranking.js';
import { fastObjectMask } from './smart-fast-selection.js';
import { opaqueRgb, requireFrame } from './smart-prompt-image.js';
import { createSmartRequestQueue } from './smart-request-queue.js';
import { isSmartPrompt } from './worker-requests.js';
import type { CachedImage, RecognitionLibrary, RecognitionPhase, RecognitionRuntime } from './smart-runtime-types.js';
import type { SmartPrompt } from './smart-selection-session-types.js';

const modelId = 'Xenova/slimsam-77-uniform';
const libraryUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let runtime: Promise<RecognitionRuntime> | undefined;
let cached: CachedImage | undefined;
let latestRequest = 0;

function report(phase: RecognitionPhase) {
  self.postMessage({ id: latestRequest, phase });
}

function reply({ id, w, h }: SmartPrompt, mask: Uint8Array<ArrayBuffer>, extra: { fallback?: true } = {}) {
  self.postMessage({ id, w, h, mask, ...extra }, { transfer: [mask.buffer] });
}

async function loadRuntime() {
  if (!runtime) {
    report('loading');
    runtime = (async () => {
      const { env, SamModel, AutoProcessor, RawImage, Tensor }: RecognitionLibrary = await import(libraryUrl);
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

async function segment(prompt: SmartPrompt) {
  const { id, key, rgba, w, h, x, y, method } = prompt;
  if (method !== 'ai') {
    const mask = fastObjectMask(requireFrame(rgba, w, h), w, h, x, y);
    if (!mask) throw new Error('No clear foreground found. Click a contrasting stroke or choose AI mode.');
    if (id === latestRequest) reply(prompt, mask);
    return;
  }
  const { model, processor, RawImage, Tensor } = await loadRuntime();
  if (cached?.key !== key) {
    const frame = requireFrame(rgba, w, h);
    report('encoding');
    const inputs = await processor(new RawImage(opaqueRgb(frame, w, h), w, h, 3));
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
    if (id === latestRequest) reply(prompt, mask);
  } finally {
    for (const tensor of [input_points, input_labels, masks, outputs?.pred_masks, outputs?.iou_scores])
      tensor?.dispose?.();
  }
}

const requests = createSmartRequestQueue<Uint8ClampedArray<ArrayBuffer>>(segment, (prompt, error) => {
  const { id, w, h, x, y, method, rgba } = prompt;
  const mask = method === 'ai' && rgba ? fastObjectMask(rgba, w, h, x, y) : null;
  if (mask) reply(prompt, mask, { fallback: true });
  else self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
});
self.onmessage = ({ data }: MessageEvent<unknown>) => {
  if (!isSmartPrompt(data)) {
    const id = typeof data === 'object' && data !== null && 'id' in data ? data.id : undefined;
    self.postMessage({ id, error: 'Recognition request is invalid.' });
    return;
  }
  latestRequest = data.id;
  requests.push(data);
};
