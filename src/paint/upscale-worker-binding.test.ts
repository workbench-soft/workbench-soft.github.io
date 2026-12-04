import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindUpscaleWorker } from './engine/upscale-worker-binding';

function fixture() {
  const putImageData = vi.fn();
  const canvas = { width: 0, height: 0, getContext: () => ({ putImageData }) };
  const worker = {
    onmessage: null as ((event: { data: unknown }) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
  };
  const ports = {
    isCurrent: vi.fn(() => true),
    makeCanvas: vi.fn(() => canvas as unknown as HTMLCanvasElement),
    onError: vi.fn(),
    onResult: vi.fn(),
    onProgress: vi.fn(),
  };
  bindUpscaleWorker(worker as unknown as Worker, ports);
  return { worker, ports, canvas, putImageData };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Paint upscale worker binding', () => {
  it('routes progress and ignores messages from obsolete jobs', () => {
    const { worker, ports } = fixture();
    worker.onmessage?.({ data: { message: 'Running', value: 0.5 } });
    expect(ports.onProgress).toHaveBeenCalledWith('Running', 0.5);
    ports.isCurrent.mockReturnValue(false);
    worker.onmessage?.({ data: { error: 'Cancelled' } });
    worker.onerror?.();
    expect(ports.onError).not.toHaveBeenCalled();
  });

  it('constructs the returned raster canvas before reporting completion', () => {
    const { worker, ports, canvas, putImageData } = fixture();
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
    const pixels = new Uint8ClampedArray(32);
    worker.onmessage?.({ data: { result: { width: 4, height: 2, pixels } } });
    expect(canvas).toMatchObject({ width: 4, height: 2 });
    expect(putImageData).toHaveBeenCalledWith(expect.objectContaining({ data: pixels, width: 4, height: 2 }), 0, 0);
    expect(ports.onResult).toHaveBeenCalledWith(canvas);
  });

  it('reports worker and raster creation failures', () => {
    const { worker, ports } = fixture();
    worker.onmessage?.({ data: { error: 'Model failed' } });
    worker.onmessageerror?.();
    ports.makeCanvas.mockImplementation(() => {
      throw Error('Canvas unavailable');
    });
    worker.onmessage?.({ data: { result: { width: 1, height: 1, pixels: new Uint8ClampedArray(4) } } });
    expect(ports.onError.mock.calls).toEqual([
      ['Model failed'],
      ['The neural runtime could not start. Try another browser or smaller image.'],
      ['Canvas unavailable'],
    ]);
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/upscale-worker-binding.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/upscale-worker-binding.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
