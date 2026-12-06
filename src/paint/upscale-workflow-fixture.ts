import { vi } from 'vitest';
import { createUpscaleJobs } from './engine/upscale-job';

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

export function jobsFixture() {
  const events = {
    clear: vi.fn(),
    running: vi.fn(),
    feedback: vi.fn(),
    complete: vi.fn(),
    stopped: vi.fn(),
  };
  return { events, jobs: createUpscaleJobs(events) };
}

export function rasterFixture(pixels = new Uint8ClampedArray([100, 150, 200, 255, 0, 0, 0, 0])) {
  function context() {
    return {
      globalCompositeOperation: 'source-over',
      imageSmoothingQuality: 'low',
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(pixels), width: 2, height: 1 })),
      putImageData: vi.fn(),
    };
  }
  const surfaces: { canvas: HTMLCanvasElement; context: ReturnType<typeof context> }[] = [];
  const makeCanvas = vi.fn(() => {
    const ctx = context();
    const canvas = { width: 0, height: 0, getContext: vi.fn(() => ctx) } as unknown as HTMLCanvasElement;
    surfaces.push({ canvas, context: ctx });
    return canvas;
  });
  return { image: { width: 2, height: 1 } as HTMLCanvasElement, makeCanvas, surfaces, pixels };
}
