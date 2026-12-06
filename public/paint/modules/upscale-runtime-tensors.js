// Generated from src/paint/engine/upscale-runtime-tensors.ts. Do not edit directly.
function disposeAll(tensors) {
  for (const tensor of new Set(tensors)) {
    try {
      tensor.dispose();
    } catch {
      continue;
    }
  }
}
export async function inferUpscaleTile(runtime, session, input, w, h) {
  const tensor = new runtime.Tensor('float32', input, [1, 3, h, w]);
  let outputs = {};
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
