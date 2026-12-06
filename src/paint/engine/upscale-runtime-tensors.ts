import type { UpscaleRuntime, UpscaleSession, UpscaleTensor } from './upscale-runtime-types.js';
import type { UpscaleTilePrediction } from './upscale-tile-types.js';

function disposeAll(tensors: Iterable<UpscaleTensor>) {
  for (const tensor of new Set(tensors)) {
    try {
      tensor.dispose();
    } catch {
      continue;
    }
  }
}

export async function inferUpscaleTile(
  runtime: UpscaleRuntime,
  session: UpscaleSession,
  input: Float32Array<ArrayBuffer>,
  w: number,
  h: number,
): Promise<UpscaleTilePrediction> {
  const tensor = new runtime.Tensor('float32', input, [1, 3, h, w]);
  let outputs: Record<string, UpscaleTensor> = {};
  const disposeOutputs = () => disposeAll(Object.values(outputs).filter((output) => output !== tensor));
  try {
    outputs = await session.run({ input: tensor });
    const prediction = outputs.output;
    if (!prediction) throw new Error('The neural model did not return an output tensor.');
    let disposed = false;
    return {
      data: prediction.data,
      dims: prediction.dims,
      dispose() {
        if (disposed) return;
        disposed = true;
        disposeOutputs();
      },
    };
  } catch (error) {
    disposeOutputs();
    throw error;
  } finally {
    disposeAll([tensor]);
  }
}
