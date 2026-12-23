export const upscaleModels = {
  photo: {
    repo: 'realesrgan-x4plus',
    hash: '4851ec156207d271f5328605d0582eeb851e656227da8aca093ced9e60789291',
    size: '64 MB',
    tile: 96,
    pad: 32,
  },
  video: {
    repo: 'realesr-animevideov3',
    hash: '78baa685a1a92cac6e14ab2af2a8ad0ef56fa48629563b1414e3a7acc54d86e2',
    size: '2.4 MB',
    tile: 192,
    pad: 24,
  },
  general: {
    repo: 'realesr-general-x4v3',
    hash: 'a946f7a9397021b9b6b7e71df3d2821b04cc09ff244423b7ca79cb191ce4a00e',
    size: '4.7 MB',
    tile: 192,
    pad: 24,
  },
};
export const modelCacheName = 'workbench-paint-models-v1';
export const runtimeFiles = [
  'ort.webgpu.min.mjs',
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
] as const;
// SHA-256 and byte lengths match the integrity-verified onnxruntime-web@1.22.0 npm package.
// Only the lazy model runtime reads them, so the startup bundle leaves them out.
export const runtimeIntegrity: Record<(typeof runtimeFiles)[number], { hash: string; bytes: number }> = {
  'ort.webgpu.min.mjs': {
    hash: 'e131e81c9324807e1e6f9103e8f8e936112827dcc9993cde9407a333b1f07ae0',
    bytes: 357582,
  },
  'ort-wasm-simd-threaded.jsep.mjs': {
    hash: '1cbcba8f2c769c1eecbab66a1b1e55ef11704515bf4306373e3db3c37cf6dcd8',
    bytes: 44677,
  },
  'ort-wasm-simd-threaded.jsep.wasm': {
    hash: 'b45970d0632383a057c27ca5b660b216f8e00c17cf8db9f6207b5e4abc839368',
    bytes: 21872216,
  },
};
export const runtimeBase = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
export const modelHeaders = { 'X-Paint-Model-Cache': '1' };
export const modelLabels = { photo: 'Photo (x4plus)', video: 'AnimeVideo v3', general: 'General v3' };

export function modelCacheKey(origin: string, model: { hash: string }) {
  return origin + '/paint/model-cache/' + model.hash + '.onnx';
}
