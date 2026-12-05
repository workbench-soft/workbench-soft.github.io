import { vi } from 'vitest';
import { nearest4x, upscalePixels } from './upscale-tile-fixture';
import { runUpscaleRuntime } from './engine/upscale-runtime';
import { upscaleRuntimeFiles } from './engine/upscale-runtime-request';
import type { UpscaleRuntime, UpscaleRuntimeRequest, UpscaleTensor } from './engine/upscale-runtime-types';

export function upscaleRuntimeFixture() {
  const events: string[] = [];
  const tensors: UpscaleTensor[] = [];
  const request: UpscaleRuntimeRequest = {
    model: { tile: 4, pad: 1 },
    bytes: new ArrayBuffer(4),
    runtime: Object.fromEntries(upscaleRuntimeFiles.map((name) => [name, new ArrayBuffer(4)])),
    pixels: upscalePixels(5, 3),
    w: 5,
    h: 3,
    scale: 2,
  };
  const session = {
    run: vi.fn(async ({ input }: { input: UpscaleTensor }) => {
      const prediction = await nearest4x(input.data, input.dims[3], input.dims[2]);
      const output = {
        ...prediction,
        dispose: vi.fn(() => {
          events.push('output:dispose');
        }),
      };
      tensors.push(output);
      return { output } as Record<string, UpscaleTensor>;
    }),
    release: vi.fn(async () => {
      events.push('session:release');
    }),
  };
  const runtime = {
    env: { wasm: { numThreads: 0 } },
    Tensor: class implements UpscaleTensor {
      dispose = vi.fn(() => {
        events.push('input:dispose');
      });
      constructor(
        _type: 'float32',
        public data: Float32Array<ArrayBuffer>,
        public dims: number[],
      ) {
        tensors.push(this);
      }
    },
    InferenceSession: {
      create: vi.fn(async () => {
        events.push('session:create');
        return session;
      }),
    },
  } satisfies UpscaleRuntime;
  const ports = {
    gpu: false,
    createUrl: vi.fn((name: string, _bytes: ArrayBuffer) => {
      events.push('url:create');
      return 'blob:' + name;
    }),
    revokeUrl: vi.fn((_url: string) => {
      events.push('url:revoke');
    }),
    load: vi.fn(async (_url: string) => runtime),
    report: vi.fn((_message: string, _value?: number) => {}),
  };
  const run = (data: unknown = request) => runUpscaleRuntime(data, ports);
  return { request, runtime, session, ports, events, tensors, run };
}
