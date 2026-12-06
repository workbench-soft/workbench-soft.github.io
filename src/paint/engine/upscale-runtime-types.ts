import type { UpscaleModelTiles } from './upscale-attempts.js';
import type { UpscaleTilePrediction } from './upscale-tile-types.js';

export type UpscaleRuntimeRequest = {
  model: UpscaleModelTiles;
  bytes: ArrayBuffer;
  runtime: Record<string, ArrayBuffer>;
  pixels: Uint8ClampedArray<ArrayBuffer>;
  w: number;
  h: number;
  scale: number;
};

export type UpscaleTensor = UpscaleTilePrediction & { dispose(): void };
export type UpscaleSession = {
  run(feeds: { input: UpscaleTensor }): Promise<Record<string, UpscaleTensor>>;
  release(): Promise<void>;
};
export type UpscaleRuntime = {
  env: { wasm: { wasmPaths?: { mjs: string; wasm: string }; numThreads: number } };
  Tensor: new (type: 'float32', data: Float32Array<ArrayBuffer>, dims: number[]) => UpscaleTensor;
  InferenceSession: {
    create(bytes: ArrayBuffer, options: { executionProviders: ('webgpu' | 'wasm')[] }): Promise<UpscaleSession>;
  };
};
export type UpscaleRuntimePorts = {
  gpu: boolean;
  createUrl(name: string, bytes: ArrayBuffer): string;
  revokeUrl(url: string): void;
  load(url: string): Promise<UpscaleRuntime>;
  report(message: string, value?: number): void;
};
