import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { extractSelectionLayer } from './engine/selection-extraction';

function fixture() {
  const canvas = {} as HTMLCanvasElement;
  const original = { canvas, name: 'Object', opacity: 0.5, blend: 'multiply', objectSourceKey: 'source' };
  const bounds = { x: 2, y: 3, w: 1, h: 1 };
  const pixels = { data: new Uint8ClampedArray([1, 2, 3, 255]), width: 1, height: 1 } as ImageData;
  const extracted = {
    bounds,
    pixels,
    coverage: pixels,
    count: 1,
    object: new Uint8ClampedArray([1, 2, 3, 255]),
    background: new Uint8ClampedArray([9, 8, 7, 255]),
  };
  const before = { revision: Symbol() };
  const ports = {
    extractSmart: vi.fn(() => extracted),
    extractManual: vi.fn(() => extracted),
    prepareEdit: vi.fn(() => before),
    documentState: vi.fn(() => before),
    makeProjectId: vi.fn(() => 'new-source'),
    newLayer: vi.fn((name: string) => ({ canvas, name, opacity: 1, blend: 'source-over' })),
    writeObject: vi.fn(),
    fillPixels: vi.fn(),
    writeBackground: vi.fn(),
    replaceActive: vi.fn(),
    insertAndActivate: vi.fn(),
    resetClone: vi.fn(),
  };
  return { original, bounds, extracted, before, ports };
}

describe('Paint selection extraction lifecycle', () => {
  it('copies an object to a layer without changing its source pixels', () => {
    const { original, bounds, before, ports } = fixture();
    const result = extractSelectionLayer(false, false, false, bounds, original, ports);
    expect(result?.before).toBe(before);
    expect(result?.item).toMatchObject({ opacity: 0.5, blend: 'multiply', objectLayer: true, objectOrigin: 'source' });
    expect(ports.documentState).toHaveBeenCalledOnce();
    expect(ports.prepareEdit).not.toHaveBeenCalled();
    expect(ports.writeBackground).not.toHaveBeenCalled();
    expect(ports.replaceActive).toHaveBeenCalledWith({ objectSourceKey: 'source' });
    expect(ports.resetClone).toHaveBeenCalledOnce();
  });

  it('repairs a lifted smart object using a copy-on-write edit', () => {
    const { original, bounds, extracted, ports } = fixture();
    extractSelectionLayer(true, true, false, bounds, original, ports);
    expect(ports.extractSmart).toHaveBeenCalledWith(original.canvas, bounds);
    expect(ports.prepareEdit).toHaveBeenCalledOnce();
    expect(extracted.pixels.data).toEqual(extracted.background);
    expect(ports.writeBackground).toHaveBeenCalledWith(extracted.pixels, 2, 3);
    expect(ports.replaceActive).toHaveBeenCalledWith({ text: null, objectSourceKey: 'source' });
  });

  it('uses solid fill only when cutting and preserves the existing origin key', () => {
    const { original, bounds, ports } = fixture();
    extractSelectionLayer(true, false, true, bounds, original, ports);
    expect(ports.fillPixels).toHaveBeenCalledOnce();
    expect(ports.makeProjectId).not.toHaveBeenCalled();
    expect(ports.insertAndActivate).toHaveBeenCalledOnce();
  });

  it('does not allocate layers or history for an empty extraction', () => {
    const { original, bounds, extracted, ports } = fixture();
    extracted.count = 0;
    expect(extractSelectionLayer(true, false, false, bounds, original, ports)).toBeNull();
    expect(ports.prepareEdit).not.toHaveBeenCalled();
    expect(ports.newLayer).not.toHaveBeenCalled();
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/selection-extraction.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/selection-extraction.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
