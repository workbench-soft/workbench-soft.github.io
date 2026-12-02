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
];
export const runtimeBase = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
export const modelHeaders = { 'X-Paint-Model-Cache': '1' };
export const modelLabels = { photo: 'Photo (x4plus)', video: 'AnimeVideo v3', general: 'General v3' };
