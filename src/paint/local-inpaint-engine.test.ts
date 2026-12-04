import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runLocalInpaint } from './engine/local-inpaint-job';
import { inpaintCropGeometry } from './engine/inpaint-crop';

function fixture() {
  const putImageData = vi.fn();
  const pixels = new Uint8ClampedArray(16);
  const coverage = new Uint8ClampedArray(16);
  const crop = {
    width: 2,
    height: 2,
    getContext: () => ({ getImageData: () => ({ data: pixels }), putImageData }),
  } as unknown as HTMLCanvasElement;
  const mask = {
    getContext: () => ({ getImageData: () => ({ data: coverage }) }),
  } as unknown as HTMLCanvasElement;
  const worker = {
    postMessage: vi.fn(),
    terminate: vi.fn(),
    onmessage: null as ((event: { data: unknown }) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
  };
  vi.stubGlobal(
    'Worker',
    class {
      constructor() {
        return worker;
      }
    },
  );
  vi.stubGlobal('location', { href: 'https://example.test/paint/' });
  vi.stubGlobal(
    'ImageData',
    class {
      constructor(
        public data: Uint8ClampedArray,
        public width: number,
        public height: number,
      ) {}
    },
  );
  return { crop, mask, worker, putImageData, pixels, coverage };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Paint local inpainting engine', () => {
  it('clips local crops but preserves square Gemini geometry beyond the document edge', () => {
    const bounds = { left: 0, top: 0, width: 20, height: 10 };
    expect(inpaintCropGeometry(bounds, 100, 100, false, false)).toEqual({
      x: 0,
      y: 0,
      cropWidth: 52,
      cropHeight: 42,
      scale: 1,
    });
    expect(inpaintCropGeometry(bounds, 100, 100, false, true)).toEqual({
      x: -32,
      y: -37,
      cropWidth: 84,
      cropHeight: 84,
      scale: 1,
    });
    expect(inpaintCropGeometry({ ...bounds, width: 2000 }, 3000, 3000, false, true).scale).toBeCloseTo(1024 / 2800);
  });

  it('transfers input buffers and applies the returned pixels', async () => {
    const { crop, mask, worker, putImageData, pixels, coverage } = fixture();
    const signal = new AbortController().signal;
    const promise = runLocalInpaint(crop, mask, signal, true, 'auto');
    expect(worker.postMessage).toHaveBeenCalledWith(
      { w: 2, h: 2, pixels, coverage, texture: true, blend: 'auto' },
      [pixels.buffer, coverage.buffer],
    );
    const result = new Uint8ClampedArray(16);
    worker.onmessage?.({ data: { result } });
    expect(await promise).toBe(crop);
    expect(putImageData).toHaveBeenCalledWith(expect.objectContaining({ data: result, width: 2, height: 2 }), 0, 0);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('terminates the worker on cancellation without changing the crop', async () => {
    const { crop, mask, worker, putImageData } = fixture();
    const controller = new AbortController();
    const promise = runLocalInpaint(crop, mask, controller.signal);
    controller.abort();
    await expect(promise).rejects.toThrow('Repair cancelled');
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(putImageData).not.toHaveBeenCalled();
  });

  it('reports worker errors and cleans up', async () => {
    const { crop, mask, worker } = fixture();
    const promise = runLocalInpaint(crop, mask, new AbortController().signal);
    worker.onmessageerror?.();
    await expect(promise).rejects.toThrow('Local repair worker failed');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});

for (const module of ['local-inpaint-job', 'inpaint-crop']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
