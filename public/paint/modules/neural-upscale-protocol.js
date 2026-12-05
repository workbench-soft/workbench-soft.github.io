// Generated from src/paint/engine/neural-upscale-protocol.ts. Do not edit directly.
const record = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 2048;
const buffer = (value) => value instanceof Uint8ClampedArray && value.buffer instanceof ArrayBuffer;
export function readNeuralUpscaleReply(data, expected) {
  const invalid = () =>
    new Error('The neural runtime returned an invalid response. Try again or choose another model.');
  if (!record(data)) throw invalid();
  const keys = Object.keys(data);
  if (keys.length === 1 && keys[0] === 'error' && text(data.error)) return { kind: 'error', error: data.error };
  if (keys.length === 1 && keys[0] === 'result' && record(data.result)) {
    const { width, height, pixels } = data.result;
    const length = expected.width * expected.height * 4;
    if (
      width !== expected.width ||
      height !== expected.height ||
      !buffer(pixels) ||
      pixels.byteLength !== length ||
      pixels.buffer.byteLength !== length
    )
      throw invalid();
    return { kind: 'result', result: { width: expected.width, height: expected.height, pixels } };
  }
  if (
    !keys.every((key) => key === 'message' || key === 'value') ||
    !text(data.message) ||
    (data.value !== undefined &&
      (typeof data.value !== 'number' || !Number.isFinite(data.value) || data.value < 0 || data.value > 1))
  )
    throw invalid();
  return { kind: 'progress', message: data.message, value: data.value };
}
