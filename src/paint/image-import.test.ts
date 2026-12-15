import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { importImageFile } from './engine/image-import';

function fixture() {
  const file = new File(['image'], 'test.png', { type: 'image/png' });
  const image = { naturalWidth: 200, naturalHeight: 100 } as HTMLImageElement;
  const context = { drawImage: vi.fn() };
  const ports = {
    busy: vi.fn(() => false),
    generation: vi.fn(() => 1),
    createUrl: vi.fn(() => 'blob:test'),
    revokeUrl: vi.fn(),
    load: vi.fn(async () => image),
    maxPixels: 100000,
    maxLayerPixels: 100000,
    documentSize: () => ({ width: 100, height: 100, ownerDocument: null }),
    makeCanvas: vi.fn(() => ({ width: 0, height: 0, getContext: () => context }) as unknown as HTMLCanvasElement),
    currentLayerPixels: () => 0,
    pixelBounds: () => ({ x: 0, y: 0, w: 200, h: 100 }),
    addLayer: vi.fn(),
    confirmDiscard: vi.fn(async () => true),
    replaceDocument: vi.fn(),
    say: vi.fn(),
  };
  return { file, image, ports, context };
}

describe('Paint image import lifecycle', () => {
  it('preserves the original source for a scaled layer and releases its object URL', async () => {
    const { file, ports, context, image } = fixture();
    await importImageFile(file, true, ports);
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 25, 100, 50);
    expect(ports.addLayer).toHaveBeenCalledWith(
      expect.objectContaining({ width: 100, height: 100 }),
      'test.png',
      expect.objectContaining({ matrix: [0.5, 0, 0, 0.5, 0, 25] }),
    );
    expect(ports.revokeUrl).toHaveBeenCalledWith('blob:test');
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
  });

  it('does not replace a document changed while discard confirmation is pending', async () => {
    const { file, ports } = fixture();
    ports.confirmDiscard.mockImplementation(async () => {
      ports.generation.mockReturnValue(2);
      return true;
    });
    await importImageFile(file, false, ports);
    expect(ports.replaceDocument).not.toHaveBeenCalled();
    expect(ports.revokeUrl).toHaveBeenCalledOnce();
  });

  it('releases the URL and reports a decode failure', async () => {
    const { file, ports } = fixture();
    ports.load.mockRejectedValue(new Error('decode failed'));
    await importImageFile(file, false, ports);
    expect(ports.say).toHaveBeenCalledWith('Could not open that image.');
    expect(ports.revokeUrl).toHaveBeenCalledOnce();
    expect(ports.replaceDocument).not.toHaveBeenCalled();
  });

  it('does not allocate a retained source beyond the memory limit', async () => {
    const { file, ports } = fixture();
    ports.maxLayerPixels = 29999;
    await importImageFile(file, true, ports);
    expect(ports.makeCanvas).toHaveBeenCalledOnce();
    expect(ports.addLayer).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Not enough layer memory to preserve the original image.');
  });

  it('rejects overlapping imports and releases ownership after failure', async () => {
    const { file, ports } = fixture();
    let reject!: (error: Error) => void;
    ports.load.mockImplementationOnce(
      () =>
        new Promise((_, fail) => {
          reject = fail;
        }),
    );
    const first = importImageFile(file, false, ports);
    await Promise.resolve();
    await importImageFile(file, false, ports);
    expect(ports.createUrl).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith('An image is already loading.');
    reject(new Error('decode failed'));
    await first;
    await importImageFile(file, false, ports);
    expect(ports.createUrl).toHaveBeenCalledTimes(2);
    expect(ports.replaceDocument).toHaveBeenCalledOnce();
  });
  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/image-import.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/image-import.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
